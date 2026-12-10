#!/usr/bin/env python3
"""Извлекает чистый текст романа и предисловия из сохранённых страниц Викитеки.

Вход : content/source/robinzon-kruzo-wikisource.html   (HTML из API: action=parse&prop=text)
       content/source/ot-redaktora-wikisource.html
Выход: content/part1.json    — блоки романа (первая часть)
       content/preface.json  — блоки предисловия А. А. Франковского

Скрипт запускается вручную; готовые JSON уже лежат в проекте.
"""
import html as htmllib
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'content', 'source')

MONTHS = 'января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря'
DATE_RE = re.compile(
    r'^((?:С\s+)?\d{1,2}-[его]{1,2}(?:,\s*\d{1,2}-[его]{1,2})*(?:\s+и\s+\d{1,2}-[его]{1,2})?'
    r'(?:\s+по\s+\d{1,2}-[его]{1,2})?'
    r'(?:\s+(?:' + MONTHS + r'))?'
    r'(?:\s+\d{4}\s+года)?)\s*\.', re.I)


def clean_inline(s):
    """Оставляет только <i>, <b class="sp"> (реплики), сноски и <br>."""
    s = re.sub(r'<sup id="cite&#95;ref-(\d+)" class="reference">.*?</sup>',
               lambda m: '\x01%d\x02' % int(m.group(1)), s, flags=re.S)
    s = re.sub(r'<span class="razr2">(.*?)</span>', r'<b class="sp">\1</b>', s, flags=re.S)
    s = re.sub(r'<br\s*/?>', '<br>', s)
    # всё остальное — снимаем, оставляя текст
    s = re.sub(r'<(?!!--)(?!/?(?:i|b|br)\b)[^>]*>', '', s)
    s = htmllib.unescape(s)
    s = re.sub(r'\x01(\d+)\x02',
               lambda m: '<sup class="fnref"><a href="#fn-%s" id="fnref-%s">%s</a></sup>' % (m.group(1), m.group(1), m.group(1)), s)
    s = re.sub(r'[ \t\r\n]+', ' ', s)
    s = re.sub(r' +([,.;:!?])', r'\1', s)
    return s.strip()


def parse_notes(notes_html):
    notes = []
    for m in re.finditer(r'<li id="cite&#95;note-(\d+)">(.*?)</li>', notes_html, re.S):
        t = re.search(r'<span class="reference-text">(.*?)</span>', m.group(2), re.S)
        notes.append({'n': int(m.group(1)), 'html': clean_inline(t.group(1)) if t else ''})
    return notes


def classify(txt):
    dm = DATE_RE.match(txt)
    if dm:
        date = dm.group(1)
        rest = txt[dm.end():].lstrip()
        if rest.startswith('—'):
            rest = rest[1:].lstrip()
        return 'j', '<span class="date">%s.</span> %s' % (date, rest)
    if txt.startswith('Примечание.'):
        return 'note', txt
    return '', txt


def parse_blocks(body, novel=True):
    blocks = []
    token = re.compile(r'<(p|table|div)\b([^>]*)>(.*?)</\1>', re.S)
    for m in token.finditer(body):
        tag, attrs, inner = m.group(1), m.group(2), m.group(3)
        if tag == 'div':
            if 'align-right' in attrs:
                txt = clean_inline(inner)
                if txt:
                    blocks.append({'type': 'sig', 'html': txt})
            continue
        if tag == 'p':
            if 'align-right' in attrs:
                txt = clean_inline(inner)
                if txt:
                    blocks.append({'type': 'sig', 'html': txt})
                continue
            txt = clean_inline(inner)
            if not txt or not re.sub(r'<[^>]+>', '', txt).strip():
                continue
            if novel and 'padding-left:18ex' in attrs and not blocks:
                blocks.append({'type': 'title', 'html': txt})
                continue
            plain = re.sub(r'<[^>]+>', '', txt)
            if re.fullmatch(r'[—–\-]{5,}', plain):
                continue  # разделительная линейка в подсчёте убитых
            if re.match(r'^\d+\s+—\s', plain):
                blocks.append({'type': 'p', 'cls': 'tally', 'html': txt})
                continue
            if re.match(r'^21 всего\.?$', plain):
                blocks.append({'type': 'p', 'cls': 'total', 'html': txt})
                continue
            cls, html = classify(txt)
            blocks.append({'type': 'p', 'cls': cls, 'html': html})
        else:
            if 'wikitable' not in attrs:
                continue
            rows = []
            for tr in re.finditer(r'<tr\b[^>]*>(.*?)</tr>', inner, re.S):
                cells = [clean_inline(c.group(1)) for c in re.finditer(r'<t[dh]\b[^>]*>(.*?)</t[dh]>', tr.group(1), re.S)]
                rows.append(cells)
            blocks.append({'type': 'table', 'rows': rows})
    return blocks


def plain_len(blocks):
    return sum(len(re.sub(r'<[^>]+>', '', b.get('html', ''))) for b in blocks if b['type'] in ('p', 'sig', 'title'))


# --- роман ----------------------------------------------------------------
raw = open(os.path.join(SRC, 'robinzon-kruzo-wikisource.html'), encoding='utf-8').read()
start = raw.find('<div class="text">')
end = raw.find('<ol class="references">')
if start < 0 or end < 0:
    sys.exit('Не найден контейнер текста романа')
blocks = parse_blocks(re.sub(r'^\s*<div class="text">', '', raw[start:end]), novel=True)
notes = parse_notes(raw[end:raw.find('</ol>', end) + 5])
json.dump({'source': 'ru.wikisource.org — «Робинзон Крузо» (Дефо; Шишмарёва)',
           'blocks': blocks, 'notes': notes},
          open(os.path.join(ROOT, 'content', 'part1.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('РОМАН  блоков:', len(blocks), '| примечаний:', len(notes), '| символов:', plain_len(blocks))
print('  дневниковых записей:', sum(1 for b in blocks if b.get('cls') == 'j'),
      '| примечаний автора:', sum(1 for b in blocks if b.get('cls') == 'note'),
      '| таблиц:', sum(1 for b in blocks if b['type'] == 'table'),
      '| подсчёт:', sum(1 for b in blocks if b.get('cls') in ('tally', 'total')))
print('  последний блок:', repr(blocks[-1].get('html', ''))[:120])

# --- предисловие ----------------------------------------------------------
praw = open(os.path.join(SRC, 'ot-redaktora-wikisource.html'), encoding='utf-8').read()
i = praw.find('licensetemplate')
j = praw.find('</table>', i)
k = praw.find('<ol class="references">')
pbody = praw[j + 8:k]
pbody = re.sub(r'<style.*?</style>', '', pbody, flags=re.S)
t = pbody.find('<div class="text">')
if t >= 0:
    pbody = pbody[t + len('<div class="text">'):]
pblocks = parse_blocks(pbody, novel=False)
pnotes = parse_notes(praw[k:praw.find('</ol>', k) + 5])
json.dump({'source': 'ru.wikisource.org — «Робинзон Крузо. От редактора» (Франковский)',
           'blocks': pblocks, 'notes': pnotes},
          open(os.path.join(ROOT, 'content', 'preface.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('ПРЕДИСЛОВИЕ  блоков:', len(pblocks), '| примечаний:', len(pnotes), '| символов:', plain_len(pblocks))
acc = 0
for n, b in enumerate(pblocks):
    L = len(re.sub(r'<[^>]+>', '', b.get('html', '')))
    acc += L
    print('  %3d %-5s %6d %s' % (n, b.get('cls') or b['type'], acc, re.sub(r'<[^>]+>', '', b.get('html', ''))[:62]))
