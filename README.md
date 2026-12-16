# 14.KE szakdolgozat

Szolgálati jegy (ticket) követő program

## Készítette

- Pécsi Dániel
- Tóth Krisztián

## A projekt telepítése

Az alábbi lépéseket meg kell előznie egy `.env` fájl létrehozásnak amelyben a `.env.example` áll segítségre.

1. Adatbázis előkészítése: `npm run db:setup`
2. Adatbázis feltöltése táblákkal: `npm run migrate`
3. Adatok betöltése adatbázisba: `npm run db:seed`
4. Futtatási módok
   1. Önálló programként telepítés: `npm run build`
      - A létrehozott program a `.next/standalone` mappában található meg
   2. Fejlesztői környezetben tesztelés: `npm run dev`
      - Elérhető a `localhost:8080` web címen

## Eredeti felépítés (kiinduló pont)

A projekt egy már létező ASPX alapú programra épül, aminek az alábbi a felépítése:

- Be- és kijelentkezés
- Jelszó módosítás
- Jegyek (ticketek) listázása
- Új jegy rögzítése
- Válasz jegyre
- Szállító, fizetési eszköz módosítása

## Eredeti adatbázis táblák

A program eredetileg az alábbi táblákkal rendelkezett, ebből indultunk ki, ezeket az információkat kellett megőriznünk, ráépítenünk:

1. Jegyek:
   - szam (sorszám, auto növekedő)
   - ido (rögzítés pontos ideje)
   - kuldte (user neve)
   - termek (string, termék/szolgáltatás megnevezése)
   - mennyiseg (string, a termék mennyisége)
   - me (string, mennyiségi egység)
   - ertek (string, várható érték)
   - szallito (string, a cég ahol a vásárlás fog történni)
   - fizmod (string, a kiválaszott lehetőségek egyike, kp-átutalás-üres)
   - igeny (string, az igény rövid leírása)
   - ittvan (logikai, beérkezett-e az igény a központba)
   - valasz (string, a válasz az igényre)
   - zart (logikai, a lezárt jegyek máshol jelennek meg)
2. Userek:
   - nev (string, user neve)
   - pw (string, user plaintext jelszava)
   - admin (logikai, ha igaz, csak válaszolni tud, új jegyet nem tud létrehozni, ha hamis akkor csak új jegyet tud létrehozni, válaszolni nem tud)
   - belep (utolsó belépés pontos ideje, vagy üres ha még nem lépett be)

## Forrásjelölés

- `.vscode` mappa, `package.json`, `next.config.ts`, `prettier.config.cjs` tartalma: https://github.com/nits68/next-frontend-starter
- `tsconfig.json`, `package.json` tartalma: https://github.com/nits68/next-backend-starter8

# Minden jog fenntartva!

A projekt felhasználása zárt forrású, vagy kereskedelmi szoftverben szigorúan tilos!  
Nyílt forrású szoftver esetében kérésre felhasználási jog adható, mellyel a projekt fejlesztőit kell megkeresni!
