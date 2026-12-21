"""Catálogo detallado de marcas deportivas y de lujo (generación + versión) para el selector de coche.

Se fusiona con public/datos/coches.json (que genera tools/coches.py). En estas marcas el modelo se
elige por grupos (p. ej. "911 · 992" → "911 GT3 RS (992)"). Uso:
    python3 tools/coches_premium.py apps/web/public/datos/coches.json
"""
import json
import sys


def G(etiqueta, prefijo, versiones, sufijo=""):
    """Grupo del desplegable: cada versión se guarda con su nombre completo."""
    return {"g": etiqueta, "m": [" ".join(x for x in (prefijo, v) if x) + (f" ({sufijo})" if sufijo else "") for v in versiones]}


PORSCHE = [
    G("911 · 992.2 (2024–)", "911", ["Carrera", "Carrera T", "Carrera S", "Carrera 4S", "Carrera GTS", "Carrera 4 GTS", "Targa 4 GTS", "Turbo S", "GT3", "GT3 Touring"], "992.2"),
    G("911 · 992 (2019–2024)", "911", ["Carrera", "Carrera T", "Carrera S", "Carrera 4", "Carrera 4S", "Carrera GTS", "Carrera 4 GTS", "Targa 4", "Targa 4S", "Targa 4 GTS", "Turbo", "Turbo S", "GT3", "GT3 Touring", "GT3 RS", "S/T", "Dakar", "Sport Classic"], "992"),
    G("911 · 991.2 (2016–2019)", "911", ["Carrera", "Carrera T", "Carrera S", "Carrera 4", "Carrera 4S", "Carrera GTS", "Carrera 4 GTS", "Targa 4", "Targa 4S", "Targa 4 GTS", "Turbo", "Turbo S", "Turbo S Exclusive", "GT3", "GT3 Touring", "GT3 RS", "GT2 RS", "Speedster"], "991.2"),
    G("911 · 991 (2011–2016)", "911", ["Carrera", "Carrera S", "Carrera 4", "Carrera 4S", "Carrera GTS", "Carrera 4 GTS", "Targa 4", "Targa 4S", "Targa 4 GTS", "Turbo", "Turbo S", "GT3", "GT3 RS", "R", "50 Aniversario"], "991"),
    G("911 · 997 (2004–2012)", "911", ["Carrera", "Carrera S", "Carrera 4", "Carrera 4S", "Carrera GTS", "Carrera 4 GTS", "Targa 4", "Targa 4S", "Turbo", "Turbo S", "GT3", "GT3 RS", "GT3 RS 4.0", "GT2", "GT2 RS", "Speedster", "Sport Classic"], "997"),
    G("911 · 996 (1997–2005)", "911", ["Carrera", "Carrera 4", "Carrera 4S", "Targa", "Turbo", "Turbo S", "GT3", "GT3 RS", "GT2"], "996"),
    G("911 · 993 (1993–1998)", "911", ["Carrera", "Carrera 4", "Carrera S", "Carrera 4S", "Targa", "Turbo", "Turbo S", "Carrera RS", "GT2"], "993"),
    G("911 · 964 (1989–1994)", "911", ["Carrera 2", "Carrera 4", "Carrera RS", "RS America", "Turbo", "Turbo 3.6", "Speedster"], "964"),
    G("911 clásicos (1964–1989)", "", ["911 (F)", "911 Carrera RS 2.7", "911 S", "911 SC", "911 Carrera 3.2", "911 Speedster (G)", "930 Turbo", "912"]),
    G("718 · 982 (2016–)", "718", ["Boxster", "Boxster T", "Boxster S", "Boxster GTS 4.0", "Spyder", "Spyder RS", "Cayman", "Cayman T", "Cayman S", "Cayman GTS 4.0", "Cayman GT4", "Cayman GT4 RS"], "982"),
    G("Boxster y Cayman · 981 (2012–2016)", "", ["Boxster", "Boxster S", "Boxster GTS", "Boxster Spyder", "Cayman", "Cayman S", "Cayman GTS", "Cayman GT4"], "981"),
    G("Boxster y Cayman · 986/987 (1996–2012)", "", ["Boxster (986)", "Boxster S (986)", "Boxster (987)", "Boxster S (987)", "Boxster Spyder (987)", "Cayman (987)", "Cayman S (987)", "Cayman R (987)"]),
    G("Taycan", "Taycan", ["", "4", "4S", "GTS", "Turbo", "Turbo S", "Turbo GT", "Turbo GT Weissach", "4 Cross Turismo", "4S Cross Turismo", "Turbo S Cross Turismo", "GTS Sport Turismo"]),
    G("Panamera", "Panamera", ["", "4", "4S", "GTS", "Turbo", "Turbo S", "4 E-Hybrid", "Turbo S E-Hybrid", "4S Sport Turismo", "GTS Sport Turismo", "Turbo S E-Hybrid Sport Turismo"]),
    G("Cayenne", "Cayenne", ["", "S", "GTS", "Turbo", "Turbo GT", "E-Hybrid", "Turbo E-Hybrid", "Turbo S E-Hybrid", "Coupé", "S Coupé", "GTS Coupé", "Turbo GT Coupé", "Electric"]),
    G("Macan", "Macan", ["", "S", "GTS", "Turbo", "4 Electric", "4S Electric", "Turbo Electric"]),
    G("Hypercars e históricos", "", ["Carrera GT", "918 Spyder", "959", "356", "550 Spyder", "914", "924", "928", "944", "968"]),
]

FERRARI = [
    G("Gama actual", "", ["296 GTB", "296 GTS", "296 Speciale", "296 Speciale A", "SF90 Stradale", "SF90 Spider", "SF90 XX Stradale", "SF90 XX Spider", "12Cilindri", "12Cilindri Spider", "Roma", "Roma Spider", "Amalfi", "Purosangue", "849 Testarossa", "F80"]),
    G("V8 central", "", ["F8 Tributo", "F8 Spider", "488 GTB", "488 Spider", "488 Pista", "488 Pista Spider", "458 Italia", "458 Spider", "458 Speciale", "458 Speciale A", "F430", "F430 Spider", "430 Scuderia", "Scuderia Spider 16M", "360 Modena", "360 Spider", "360 Challenge Stradale", "F355 Berlinetta", "F355 GTS", "F355 Spider", "348", "328", "308"]),
    G("V12 delantero", "", ["812 Superfast", "812 GTS", "812 Competizione", "812 Competizione A", "F12berlinetta", "F12tdf", "599 GTB Fiorano", "599 GTO", "SA Aperta", "575M Maranello", "550 Maranello", "550 Barchetta", "612 Scaglietti", "456 GT"]),
    G("GT 2+2", "", ["GTC4Lusso", "GTC4Lusso T", "FF", "Portofino", "Portofino M", "California", "California T"]),
    G("Icona y series especiales", "", ["Monza SP1", "Monza SP2", "Daytona SP3"]),
    G("Hypercars", "", ["LaFerrari", "LaFerrari Aperta", "Enzo", "F50", "F40", "288 GTO"]),
    G("Clásicos", "", ["Testarossa", "512 TR", "F512 M", "512 BB", "365 GTB/4 Daytona", "275 GTB", "250 GT", "Dino 246 GT", "Mondial"]),
]

LAMBORGHINI = [
    G("Gama actual", "", ["Revuelto", "Temerario", "Urus SE", "Urus Performante", "Urus S"]),
    G("Huracán (2014–2024)", "Huracán", ["LP 610-4", "LP 580-2", "Spyder", "Performante", "Performante Spyder", "EVO", "EVO RWD", "EVO Spyder", "STO", "Tecnica", "Sterrato"]),
    G("Aventador (2011–2022)", "Aventador", ["LP 700-4", "LP 700-4 Roadster", "SV", "SV Roadster", "S", "S Roadster", "SVJ", "SVJ Roadster", "LP 780-4 Ultimae", "LP 780-4 Ultimae Roadster"]),
    G("Urus (2018–2024)", "", ["Urus"]),
    G("Gallardo (2003–2013)", "Gallardo", ["", "Spyder", "SE", "Superleggera", "LP 560-4", "LP 560-4 Spyder", "LP 550-2", "LP 570-4 Superleggera", "LP 570-4 Performante"]),
    G("Murciélago (2001–2010)", "Murciélago", ["", "Roadster", "LP 640", "LP 640 Roadster", "LP 670-4 SuperVeloce"]),
    G("Series limitadas", "", ["Sián FKP 37", "Sián Roadster", "Countach LPI 800-4", "Centenario", "Veneno", "Reventón", "Invencible", "Autentica"]),
    G("Clásicos", "", ["Diablo", "Diablo VT", "Diablo SV", "Diablo GT", "Countach", "Countach 25th Anniversary", "Miura", "Espada", "Jalpa", "LM002"]),
]

MCLAREN = [
    G("Gama actual", "", ["W1", "750S", "750S Spider", "Artura", "Artura Spider", "GTS"]),
    G("Super Series", "", ["720S", "720S Spider", "765LT", "765LT Spider", "650S", "650S Spider", "675LT", "675LT Spider", "12C", "12C Spider"]),
    G("Sports Series y GT", "", ["570S", "570S Spider", "570GT", "540C", "600LT", "600LT Spider", "620R", "GT"]),
    G("Ultimate Series", "", ["Senna", "Senna GTR", "P1", "P1 GTR", "Speedtail", "Elva", "Sabre", "F1"]),
]

ASTON = [
    G("Gama actual", "", ["Vanquish", "Vanquish Volante", "DB12", "DB12 Volante", "Vantage", "Vantage Roadster", "DBX707", "DBX"]),
    G("Hypercars y series especiales", "", ["Valkyrie", "Valkyrie Spider", "Valhalla", "Valour", "Valiant", "Victor", "One-77", "Vulcan", "DBS 770 Ultimate", "V12 Speedster"]),
    G("Generaciones anteriores", "", ["DBS Superleggera", "DBS Superleggera Volante", "DB11 V8", "DB11 V12", "DB11 AMR", "DB11 Volante", "Vantage (2018)", "Vantage F1 Edition", "V12 Vantage (2022)", "V8 Vantage", "V8 Vantage S", "V12 Vantage", "V12 Vantage S", "DB9", "DB9 Volante", "DBS (2007)", "Vanquish (2012)", "Vanquish S (2004)", "Rapide", "Rapide AMR", "DB7", "Virage"]),
    G("Clásicos", "", ["DB4", "DB5", "DB6", "DBS (1967)", "V8 Vantage (1977)", "Lagonda"]),
]

BENTLEY = [
    G("Continental GT", "Continental", ["GT", "GT V8", "GT Speed", "GT Mulliner", "GT Azure", "GT3-R", "Supersports", "GTC", "GTC V8", "GTC Speed"]),
    G("Flying Spur", "Flying Spur", ["", "V8", "Speed", "Mulliner", "Azure"]),
    G("Bentayga", "Bentayga", ["", "V8", "S", "Speed", "Hybrid", "EWB", "EWB Mulliner"]),
    G("Mulliner y clásicos", "", ["Batur", "Bacalar", "Mulsanne", "Mulsanne Speed", "Arnage", "Azure", "Brooklands", "Turbo R"]),
]

MASERATI = [
    G("Gama actual", "", ["MCPura", "MCPura Cielo", "MC20", "MC20 Cielo", "GT2 Stradale", "GranTurismo Modena", "GranTurismo Trofeo", "GranTurismo Folgore", "GranCabrio Trofeo", "GranCabrio Folgore", "Grecale", "Grecale Trofeo", "Grecale Folgore"]),
    G("Generaciones anteriores", "", ["Levante", "Levante Trofeo", "Ghibli", "Ghibli Trofeo", "Quattroporte", "Quattroporte Trofeo", "GranTurismo (2007)", "GranTurismo MC Stradale", "GranCabrio (2010)", "MC12", "Coupé", "Spyder", "3200 GT"]),
    G("Clásicos", "", ["Bora", "Merak", "Ghibli (1967)", "Khamsin", "Mistral", "Biturbo"]),
]

AMG = [
    G("AMG GT · C192 (2023–)", "AMG GT", ["43", "55 4MATIC+", "63 4MATIC+", "63 S E Performance", "63 PRO", "Black Series"]),
    G("AMG GT · C190 (2014–2022)", "AMG GT", ["", "S", "C", "R", "R Pro", "Black Series", "Roadster", "C Roadster", "R Roadster"]),
    G("AMG GT 4 puertas", "AMG GT", ["43 4 puertas", "53 4 puertas", "63 4 puertas", "63 S 4 puertas", "63 S E Performance 4 puertas"]),
    G("SLS y hypercars", "", ["SLS AMG", "SLS AMG Roadster", "SLS AMG GT", "SLS AMG Black Series", "SLS AMG Electric Drive", "AMG ONE", "SLR McLaren", "SLR McLaren Roadster", "SLR Stirling Moss", "CLK GTR"]),
    G("Berlinas y coupés AMG", "", ["C 63 S E Performance (W206)", "C 63 S (W205)", "C 63 (W205)", "C 63 (W204)", "C 63 Black Series", "E 63 S (W213)", "E 63 (W212)", "S 63 Coupé", "S 65 Coupé", "CL 65", "CLS 63", "CLA 45 S", "A 45 S", "C 43", "E 53"]),
    G("SL y G AMG", "", ["SL 63 (R232)", "SL 55 (R232)", "SL 63 (R231)", "SL 65 Black Series", "SL 55 (R230)", "G 63", "G 63 4x4²", "G 65"]),
    G("SUV AMG", "", ["GLE 63 S", "GLE 63 S Coupé", "GLS 63", "GLC 63 S", "GLB 35", "EQS 53"]),
]

BMW_M = [
    G("M2", "M2", ["(G87)", "CS (G87)", "(F87)", "Competition (F87)", "CS (F87)"]),
    G("M3", "M3", ["(G80)", "Competition (G80)", "CS (G80)", "Touring (G81)", "(F80)", "Competition (F80)", "CS (F80)", "GTS (E92)", "(E92)", "(E90)", "(E93)", "CSL (E46)", "(E46)", "(E36)", "(E30)", "Sport Evolution (E30)"]),
    G("M4", "M4", ["(G82)", "Competition (G82)", "CSL (G82)", "CS (G82)", "Cabrio (G83)", "(F82)", "Competition (F82)", "CS (F82)", "GTS (F82)", "DTM Champion Edition"]),
    G("M5", "M5", ["(G90)", "Touring (G99)", "(F90)", "Competition (F90)", "CS (F90)", "(F10)", "(E60)", "(E39)", "(E34)", "(E28)"]),
    G("M6, M8 y Z", "", ["M8 Competition Coupé", "M8 Competition Gran Coupé", "M8 Cabrio", "M6 (F13)", "M6 Gran Coupé", "M6 (E63)", "M635 CSi (E24)", "Z4 M Coupé", "Z4 GT3", "Z8", "M Coupé (Z3)", "M1", "1M Coupé", "3.0 CSL", "M3.0 CSL", "i8", "i8 Roadster"]),
    G("SUV M", "", ["XM", "XM Label", "X5 M Competition", "X6 M Competition", "X3 M", "X4 M"]),
]

AUDI_RS = [
    G("R8", "R8", ["V10 performance (4S)", "V10 RWD (4S)", "GT (4S)", "V10 plus (4S)", "V10 (4S)", "Spyder (4S)", "V8 (42)", "V10 (42)", "V10 plus (42)", "GT (42)", "Spyder (42)"]),
    G("RS", "", ["RS e-tron GT", "RS e-tron GT performance", "RS 3 (8Y)", "RS 3 (8V)", "RS 4 Avant (B9)", "RS 4 Avant (B8)", "RS 4 (B7)", "RS 4 Avant (B5)", "RS 5 (B9)", "RS 5 (B8)", "RS 6 Avant GT", "RS 6 Avant (C8)", "RS 6 Avant (C7)", "RS 6 (C6)", "RS 6 (C5)", "RS 7 (C8)", "RS 7 (C7)", "RS Q3", "RS Q8", "TT RS", "RS 2 Avant", "Sport quattro"]),
]

OTRAS = {
    "Rolls-Royce": [G("Modelos", "", ["Spectre", "Cullinan", "Cullinan Black Badge", "Phantom", "Ghost", "Ghost Black Badge", "Wraith", "Wraith Black Badge", "Dawn", "Silver Shadow", "Corniche"])],
    "Bugatti": [G("Modelos", "", ["Tourbillon", "Chiron", "Chiron Sport", "Chiron Pur Sport", "Chiron Super Sport", "Chiron Super Sport 300+", "Divo", "Bolide", "Mistral", "Centodieci", "Veyron", "Veyron Grand Sport", "Veyron Super Sport", "Veyron Grand Sport Vitesse", "EB110"])],
    "Pagani": [G("Modelos", "", ["Utopia", "Huayra", "Huayra Roadster", "Huayra BC", "Huayra R", "Zonda", "Zonda F", "Zonda Cinque", "Zonda R"])],
    "Koenigsegg": [G("Modelos", "", ["Jesko", "Jesko Absolut", "Gemera", "CC850", "Regera", "Agera", "Agera R", "Agera RS", "One:1", "CCX", "CCXR"])],
    "Lotus": [G("Modelos", "", ["Emira", "Evija", "Eletre", "Evora", "Evora GT", "Exige", "Exige Cup 430", "Elise", "Elise Cup 250", "3-Eleven", "Esprit"])],
    "Alpine": [G("Modelos", "", ["A110", "A110 S", "A110 GT", "A110 R", "A290", "A310"])],
    "Chevrolet": [G("Corvette", "Corvette", ["Stingray (C8)", "E-Ray (C8)", "Z06 (C8)", "ZR1 (C8)", "Stingray (C7)", "Grand Sport (C7)", "Z06 (C7)", "ZR1 (C7)", "Z06 (C6)", "ZR1 (C6)", "(C5)", "(C3)", "(C2)"])],
    "Ford": [G("Deportivos", "", ["GT (2017)", "GT (2005)", "GT40", "Mustang Shelby GT500", "Mustang Shelby GT350", "Mustang GT", "Mustang Mach 1", "Mustang Dark Horse", "Focus RS", "Sierra RS Cosworth", "Escort RS Cosworth"])],
    "Nissan": [G("GT-R", "", ["GT-R (R35)", "GT-R Nismo (R35)", "Skyline GT-R (R34)", "Skyline GT-R (R33)", "Skyline GT-R (R32)", "Z", "370Z Nismo"])],
    "Honda": [G("Deportivos", "", ["NSX (2016)", "NSX Type S", "NSX (1990)", "S2000", "Civic Type R"])],
    "Lexus": [G("Deportivos", "", ["LFA", "LC 500", "LC 500 Cabrio", "RC F"])],
    "Alfa Romeo": [G("Deportivos", "", ["33 Stradale (2024)", "Giulia Quadrifoglio", "Giulia GTAm", "Stelvio Quadrifoglio", "4C", "4C Spider", "8C Competizione", "8C Spider", "Montreal"])],
    "Jaguar": [G("Deportivos", "", ["F-Type R", "F-Type SVR", "F-Type P450", "XKR-S", "XK", "XJ220", "E-Type", "Project 7"])],
    "Rimac": [G("Modelos", "", ["Nevera", "Nevera R"])],
}


def planos(lista):
    """Modelos sueltos de una marca (también si ya se fusionó antes: grupo "Otros modelos")."""
    out = []
    for x in lista or []:
        if isinstance(x, str):
            out.append(x)
        elif x.get("g") == "Otros modelos":
            out.extend(x["m"])
    return out


def fusionar(ruta):
    cat = json.load(open(ruta, encoding="utf-8"))
    # Marcas sustituidas por el catálogo detallado
    for marca, grupos in [("Porsche", PORSCHE), ("Ferrari", FERRARI), ("Lamborghini", LAMBORGHINI), ("McLaren", MCLAREN),
                          ("Aston Martin", ASTON), ("Bentley", BENTLEY), ("Maserati", MASERATI), *OTRAS.items()]:
        extra = []
        if marca in ("Chevrolet", "Ford", "Nissan", "Honda", "Lexus", "Alfa Romeo", "Jaguar", "Alpine"):
            # marcas generalistas: además del bloque deportivo, el resto de modelos
            ya = {m for g in grupos for m in g["m"]}
            resto = [m for m in planos(cat.get(marca)) if m not in ya]
            if resto:
                extra = [{"g": "Otros modelos", "m": resto}]
        cat[marca] = grupos + extra
    # Marcas con división deportiva: grupos detallados + el resto de modelos
    for marca, grupos in [("Mercedes-Benz", AMG), ("BMW", BMW_M), ("Audi", AUDI_RS)]:
        resto = planos(cat.get(marca))
        cat[marca] = grupos + ([{"g": "Otros modelos", "m": resto}] if resto else [])
    cat["Mercedes-AMG"] = AMG
    cat = dict(sorted(cat.items(), key=lambda kv: kv[0].lower()))
    json.dump(cat, open(ruta, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    n = sum(len(g["m"]) for v in cat.values() if v and isinstance(v[0], dict) for g in v)
    print(f"{len(cat)} marcas; {n} versiones en marcas detalladas")


if __name__ == "__main__":
    fusionar(sys.argv[1])
