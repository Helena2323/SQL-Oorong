-- Öörongi mängus kasutatavad jaamakoodid on väljamõeldud.
PRAGMA foreign_keys = ON;

CREATE TABLE jaamad (
    nimi TEXT PRIMARY KEY NOT NULL,
    jaamakood TEXT NOT NULL UNIQUE
);

INSERT INTO jaamad (nimi, jaamakood) VALUES
    ('Viljandi', 'VIL'),
    ('Tartu',    'TAR'),
    ('Türi',     'TYR'),
    ('Tallinn',  'TLN'),
    ('Narva',    'NRV'),
    ('Jõgeva',   'JGV'),
    ('Valga',    'VLG'),
    ('Tapa',     'TAP'),
    ('Rakvere',  'RKV'),
    ('Keila',    'KEI');

-- Mäng lisab siia vahetuse alustamisel selle vahetuse sõiduplaani.
CREATE TABLE rongid (
    sihtkoht TEXT NOT NULL REFERENCES jaamad(nimi),
    valjumisaeg TEXT NOT NULL,
    perroon INTEGER NOT NULL
);
