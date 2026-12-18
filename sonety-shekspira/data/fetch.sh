for i in $(seq 1 154); do
  curl -sGL -m 30 -A "SonnetsBot/1.0 (test@example.com)" "https://ru.wikisource.org/w/index.php" --data-urlencode "title=Сонет $i (Шекспир; Гербель)" --data-urlencode "action=raw" -o ru/$i.txt &
  if (( i % 10 == 0 )); then wait; fi
done
wait
