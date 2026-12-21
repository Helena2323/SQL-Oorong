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

Kirjuta näiteks `SE` ja kinnita pakutud sõna `SELECT` Tab- või Enter-klahviga. Kui sobivaid soovitusi on mitu, vali soovitud sõna üles- ja allanoolega ning kinnita see Tab- või Enter-klahviga. Soovituse võib endiselt valida ka hiirega. Päringu käivitamiseks vajuta Windowsis Ctrl+Enter või Macis Cmd+Enter; sama teeb nupp „Käivita päring“. Tabelite seosed leiad päringuabist. Sama tulemuse võib leida erinevate päringutega. Kui mõni nõutud SQL-i võte jäi proovimata, pakub mäng vahetuse lõpus vastava ülesande uuesti harjutusandmetel.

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


## Ühe vahetuse läbimäng

### Mängu algus

Vahetuse alguses on näha õhtune sõiduplaan ja esimene ülesanne.

![Õhtuse vahetuse algus](kuvatommised/mangu-algus.png)

### Ülesanne 1

SELECT ja FROM kuvavad rongide sihtkohad, väljumisajad ja perroonid.

![Ülesande 1 päring ja mängu tagasiside](kuvatommised/ulesanne-1.png)

### Ülesanne 2

WHERE perroon = 3 jätab tabelisse ainult kolmandalt perroonilt väljuvad rongid.

![Ülesande 2 päring ja mängu tagasiside](kuvatommised/ulesanne-2.png)

### Ülesanne 3

AND seob sihtkoha ja kellaaja tingimused. ORDER BY ja LIMIT leiavad esimese sobiva Tartu rongi pärast kella 18.57.

![Ülesande 3 päring ja mängu tagasiside](kuvatommised/ulesanne-3.png)

### Ülesanne 4

IN valib Tartu ja Viljandi väljumised. DISTINCT näitab iga kasutatavat perrooni ühe korra.

![Ülesande 4 päring ja mängu tagasiside](kuvatommised/ulesanne-4.png)

### Ülesanne 5

LIKE otsib piletinumbri algust. OR lubab nii R- kui ka AEG-algusega piletid.

![Ülesande 5 päring ja mängu tagasiside](kuvatommised/ulesanne-5.png)

### Ülesanne 6

INNER JOIN seob rongi sihtkoha ON-tingimuse abil jaama nimega, et kuvada väljumisaja kõrval jaamakood.

![Ülesande 6 päring ja mängu tagasiside](kuvatommised/ulesanne-6.png)

### Ülesanne 7

GROUP BY rühmitab broneeringud sihtkoha järgi. COUNT loendab piletid ja SUM liidab kohad. Selle järgi saab valida rühmale sihtkoha.

![Ülesande 7 päring ja mängu tagasiside](kuvatommised/ulesanne-7.png)

### Ülesanne 8

INSERT lisab eelmise päringu põhjal Tartusse kahe kohaga rühmapileti ÖÖ-7.

![Ülesande 8 päring ja mängu tagasiside](kuvatommised/ulesanne-8.png)

### Ülesanne 9

UPDATE suurendab pileti ÖÖ-7 kohtade arvu kahelt kolmele.

![Ülesande 9 päring ja mängu tagasiside](kuvatommised/ulesanne-9.png)

### Ülesanne 10

DELETE eemaldab aegunud pileti AEG-1. Teiste reisijate broneeringud jäävad tabelisse.

![Ülesande 10 päring ja mängu tagasiside](kuvatommised/ulesanne-10.png)

### Mängu lõpp

Teade „Head ööd, jaamakorraldaja!“ kinnitab, et kõik kümme ülesannet on läbitud.

![Lõppenud vahetuse teade](kuvatommised/mangu-lopp.png)
