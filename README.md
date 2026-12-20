# SQL Öörong

[Ava SQL Öörongi mäng](https://oorong.helenavotti.me/)

Oled õhtuses vahetuses jaamakorraldaja. Sinu eesmärk on leida reisijale õige rong ja perroon. Kasutad selleks väljamõeldud sõiduplaani ja kirjutad SQL-päringud ise.

## Kuidas mängida

1. Loe ülesannet ja vaata õhtust sõiduplaani. Tabeli nimi on `rongid`. Veerg `sihtkoht` näitab linna, `valjumisaeg` kellaaega ja `perroon` perrooni numbrit. Kasuta päringus veerunimesid täpselt sellisel kujul.
2. Kirjuta oma lahendus väljale „Sinu SQL-päring“ ja vajuta „Käivita päring“. Vaata tulemuste tabelit ja mängu tagasisidet. Kui jääd hätta, vajuta „Ava vihje“. Saad oma päringut muuta ja uuesti proovida.
3. Pärast õiget tulemust liigu järgmise ülesande juurde. Edenemise näidik ütleb, mitu ülesannet oled läbinud.

| Ülesanne | Mida sõiduplaanist leida? |
| --- | --- |
| Vahetuse algus | Kuva kõik väljumised. Vali iga rongi kohta ülesandes küsitud veerud. |
| Reisija sihtkoht või õige perroon | Leia väljumised, mis sobivad reisija linna või perrooni järgi. |
| Viimane pilet | Leia reisijale üks rong. Loe, kas ta vajab esimest väljumist **pärast** või viimast väljumist **enne** etteantud kellaaega. Kuva kellaaeg ja perroon. |

Pärast kolmandat ülesannet võtab sinuga ühendust jaama infolaud. Kontrolli perroone, võrdle pileteid ja otsi väljumiste juurde jaamakoode. Seejärel otsusta oma päringu põhjal, millisesse sihtkohta lisada rühmapilet. Muudatused jäävad sinu vahetuse broneeringutesse. Lõpuks lisandub rühma üks inimene ning üks ootel koht tuleb vabastada.

Kirjuta näiteks `SE` ja vajuta pakutud sõnale `SELECT`. Tabelite seosed leiad päringuabist. Sama tulemuse võib leida erinevate päringutega. Kui mõni nõutud SQL-i võte jäi proovimata, pakub mäng vahetuse lõpus vastava ülesande uuesti harjutusandmetel.

Pooleli jäänud mängu jätkamiseks ava sama aadress samas brauseris. Uue sõiduplaaniga alustamiseks vajuta „Alusta uuesti“ ja kinnita valik. Vahetuse lõpus kuvatakse „Head ööd, jaamakorraldaja!“.

## Millal SQL-i võimalusi kasutatakse?

| Ülesanne | Mängija kasutatavad võimalused |
| --- | --- |
| 1. Vahetuse algus | 1. SELECT, 2. FROM |
| 2. Reisija sihtkoht või õige perroon | 4. WHERE, 5. võrdlus |
| 3. Viimane pilet | 6. AND, 10. ORDER BY, 11. LIMIT |
| 4. Kahe liini tabloo | 3. DISTINCT, 8. IN |
| 5. Rühma- ja ootenimekiri | 7. OR, 9. LIKE |
| 6. Jaama teade | 12. INNER JOIN koos ON-tingimusega |
| 7. Kuhu suunata lisakohad? | 13. COUNT, 14. SUM, 15. GROUP BY |
| 8. Rühma uus pilet | 16. INSERT |
| 9. Veel üks reisija | 17. UPDATE |
| 10. Vabasta ootel koht | 18. DELETE |

## Käivitamine

Mäng kasutab brauseris töötavat SQLite 3.45.2 andmebaasi (sql.js). Iga mängija kasutab oma vahetuse andmeid. Serveeri hoidla faile staatilise veebiserveriga. Kohalikuks proovimiseks käivita hoidla kaustas `python -m http.server 8000` ning ava brauseris `http://localhost:8000/`.
