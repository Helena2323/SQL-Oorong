// Sama vahetuse andmeid kasutavad nii ülesandekaart kui ka SQLite'i töölaud.
function destinations(shift) {
    return [...new Set(shift.rows.map(row => row[0]))];
}

function initialBookings(shift) {
    const cities = destinations(shift);
    const offset = shift.rows[0][2] % cities.length;
    const [first, second, third] = [...cities.slice(offset), ...cities.slice(0, offset)];
    return [
        ['R-11', first, 3], ['R-12', first, 4], ['P-21', second, 2],
        ['P-22', third, 2], ['AEG-1', second, 1]
    ];
}

function extraLessons(shift) {
    const [first, second] = destinations(shift);
    return [
        {title: 'Kahe liini tabloo', task: `Infolaud vajab linnade ${first} ja ${second} väljumisperroone. Kuva ainult erinevad perrooni numbrid.`, hints: ['Otsi tabelist rongid. Mõlemad linnad sobivad.', 'IN kontrollib loendisse kuulumist. DISTINCT eemaldab korduvad tulemused.']},
        {title: 'Rühma- ja ootenimekiri', task: 'Kuva broneeringute piletinumbrid, mis algavad R- või AEG-. Neid reisijaid ootab kassas teade.', hints: ['Tabel on broneeringud. Otsi veerust pilet kaht võimalikku algust.', 'LIKE otsib mustrit, % lubab suvalist lõppu. OR ühendab kaks võimalust.']},
        {title: 'Jaama teade', task: `Leia iga ${first} rongi väljumisaeg ja jaamakood. Kellaaeg on sõiduplaanis, kood jaamade tabelis.`, hints: ['Vaata abi jaotist „Millised tabelid on seotud?“.', 'INNER JOIN seob tabelid ning ON ütleb, millised nimed peavad kattuma.']},
        {title: 'Kuhu suunata lisakohad?', task: 'Kuva iga sihtkoha nimi, broneeringute arv ja broneeritud kohtade summa. Jäta meelde linn, kus on kõige rohkem kohti broneeritud. Sinna suunad järgmise rühma lisakohad.', hints: ['Tabelis broneeringud tähistab üks rida üht broneeringut. Ühel piletil võib olla mitu kohta.', 'GROUP BY koondab sihtkohad. COUNT loendab broneeringuid, SUM liidab kohad.']},
        {title: 'Rühma uus pilet', task: 'Lisa broneeringute tabelisse pilet ÖÖ-7 kahele inimesele. Vali eelmise kokkuvõtte põhjal kõige suurema kohtade nõudlusega sihtkoht. Võid kokkuvõtte uuesti käivitada.', hints: ['Kasuta tabelit broneeringud ja veerge pilet, sihtkoht, kohti.', 'INSERT lisab ühe rea. Piletinumber ja linna nimi on tekst.']},
        {title: 'Veel üks reisija', task: 'Rühm võtab ühe reisija juurde. Muuda ainult pileti ÖÖ-7 kohtade arv kolmeks.', hints: ['Sama pilet on eelmise sammu järel tabelis alles.', 'UPDATE muudab olemasolevat rida. SET määrab uue väärtuse ja WHERE valib pileti.']},
        {title: 'Vabasta ootel koht', task: 'Ooteaeg lõppes. Eemalda ainult aegunud broneering AEG-1. Kõik teised reisijad peavad nimekirja alles jääma.', hints: ['Vaata enne kustutamist broneeringute tabelit.', 'DELETE kustutab ridu. Piira muudatus WHERE abil ühe piletinumbriga.']}
    ];
}

function setupBookings(db, shift, saved) {
    db.run('CREATE TABLE broneeringud (pilet TEXT PRIMARY KEY NOT NULL, sihtkoht TEXT NOT NULL REFERENCES jaamad(nimi), kohti INTEGER NOT NULL CHECK(kohti > 0 AND typeof(kohti) = \'integer\'))');
    for (const row of saved || initialBookings(shift)) {
        db.run('INSERT INTO broneeringud VALUES (?, ?, ?)', row);
    }
}

function runStationTask(db, data) {
    const {shift, sql, step} = data;
    for (const row of shift.rows) db.run('INSERT INTO rongid VALUES (?, ?, ?)', row);
    const [first, second] = destinations(shift);
    const readBookings = () => db.exec('SELECT pilet, sihtkoht, kohti FROM broneeringud ORDER BY pilet')[0];
    const before = readBookings();
    const summaries = 'SELECT sihtkoht, COUNT(*), SUM(kohti) FROM broneeringud GROUP BY sihtkoht';
    const mostRequested = db.exec(summaries + ' ORDER BY SUM(kohti) DESC LIMIT 1')[0].values[0][0];
    const references = [
        ['SELECT DISTINCT perroon FROM rongid WHERE sihtkoht IN (?, ?)', [first, second]],
        ["SELECT pilet FROM broneeringud WHERE pilet LIKE 'R-%' OR pilet LIKE 'AEG-%'", []],
        ['SELECT valjumisaeg, jaamakood FROM rongid INNER JOIN jaamad ON rongid.sihtkoht = jaamad.nimi WHERE sihtkoht = ?', [first]],
        [summaries, []]
    ];
    function sorted(rows) { return rows.map(row => JSON.stringify(row)).sort(); }
    let expected;
    if (step < 7) {
        const [query, args] = references[step - 3];
        expected = db.exec(query, args)[0];
        db.run('PRAGMA query_only=ON');
    } else {
        // Võrdleme kogu andmebaasi sisu, et kaitsta ka kõrvalisi ridu.
        db.run('SAVEPOINT ootus');
        if (step === 7) db.run('INSERT OR IGNORE INTO broneeringud VALUES (?, ?, 2)', ['ÖÖ-7', mostRequested]);
        if (step === 8) db.run("UPDATE broneeringud SET kohti=3 WHERE pilet='ÖÖ-7'");
        if (step === 9) db.run("DELETE FROM broneeringud WHERE pilet='AEG-1'");
        expected = readBookings();
        db.run('ROLLBACK TO ootus; RELEASE ootus');
    }
    const readBase = () => JSON.stringify(['rongid', 'jaamad'].map(table => db.exec('SELECT * FROM '+table+' ORDER BY rowid')));
    const base = readBase();
    const iterator = db.iterateStatements(sql);
    let count = 0, columns = [], values = [];
    for (const statement of iterator) {
            if (++count > 1) throw Error('Käivita korraga üks SQL-lause.');
            columns = statement.getColumnNames();
            while (statement.step()) {
                if (values.length >= 100) throw Error('LIMIT');
                values.push(statement.get());
            }
    }
    if (!count) throw Error('EMPTY');
    if (step < 7) {
        const correct = columns.length === expected.columns.length && sameResult(values, expected.values, columns.length);
        return {columns, values, correct, reason: 'Võrdle oma tulemust ülesandega. Kontrolli valitud veerge, kordusi ja tingimusi.'};
    }
    const after = readBookings() || {columns:before.columns, values:[]};
    const correct = base === readBase() && JSON.stringify(sorted(after.values)) === JSON.stringify(sorted(expected.values));
    const reason = columns.length ? 'Päring töötas. Kasuta saadud infot ülesandes kirjeldatud muudatuse tegemiseks.' : 'Muudatus ei vastanud ülesandele ja jäeti salvestamata. Kontrolli piletit, sihtkohta ja kohtade arvu.';
    return {columns:columns.length ? columns : after.columns, values:columns.length ? values : after.values, correct, reason, bookings:correct ? after.values : undefined};
}

// Lubame veergude ümberjärjestamist, aliaseid ja tulemuse suvalist reastust.
function sameResult(actual, expected, width) {
    if (actual.length !== expected.length) return false;
    const target = expected.map(row => JSON.stringify(row)).sort().join('\n');
    function matches(order) {
        if (order.length === width) {
            return actual.map(row => JSON.stringify(order.map(i => row[i]))).sort().join('\n') === target;
        }
        return Array.from({length:width}, (_, i) => i).some(i => !order.includes(i) && matches([...order, i]));
    }
    return matches([]);
}
