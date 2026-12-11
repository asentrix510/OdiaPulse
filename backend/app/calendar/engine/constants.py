"""Bilingual Odia & English Panchanga constants, Unicode numerals, and curated meanings."""

from __future__ import annotations

from typing import Dict, List, Tuple

# Indexed by Python's date.weekday() (0=Monday .. 6=Sunday)
ODIA_WEEKDAYS: List[Tuple[str, str]] = [
    ("Somabara (Monday)", "ସୋମବାର"),
    ("Mangalabara (Tuesday)", "ମଙ୍ଗଳବାର"),
    ("Budhabara (Wednesday)", "ବୁଧବାର"),
    ("Gurubara (Thursday)", "ଗୁରୁବାର"),
    ("Shukrabara (Friday)", "ଶୁକ୍ରବାର"),
    ("Shanibara (Saturday)", "ଶନିବାର"),
    ("Rabibara (Sunday)", "ରବିବାର"),
]

# Odia Solar Months (Sauramana) aligned to sidereal Rashis (0=Mesha .. 11=Meena)
ODIA_SOLAR_MONTHS: List[Tuple[str, str]] = [
    ("Baisakha", "ବୈଶାଖ"),
    ("Jyestha", "ଜ୍ୟେଷ୍ଠ"),
    ("Ashadha", "ଆଷାଢ଼"),
    ("Shravana", "ଶ୍ରାବଣ"),
    ("Bhadrapada", "ଭାଦ୍ରବ"),
    ("Ashwina", "ଆଶ୍ୱିନ"),
    ("Kartika", "କାର୍ତ୍ତିକ"),
    ("Margashira", "ମାର୍ଗଶିର"),
    ("Pausha", "ପୌଷ"),
    ("Magha", "ମାଘ"),
    ("Phalguna", "ଫାଲ୍ଗୁନ"),
    ("Chaitra", "ଚୈତ୍ର"),
]

RASHIS: List[Tuple[str, str]] = [
    ("Mesha", "ମେଷ"),
    ("Vrishabha", "ବୃଷ"),
    ("Mithuna", "ମିଥୁନ"),
    ("Karkata", "କର୍କଟ"),
    ("Simha", "ସିଂହ"),
    ("Kanya", "କନ୍ୟା"),
    ("Tula", "ତୁଳା"),
    ("Vrishchika", "ବିଛା"),
    ("Dhanu", "ଧନୁ"),
    ("Makara", "ମକର"),
    ("Kumbha", "କୁମ୍ଭ"),
    ("Meena", "ମୀନ"),
]

# Tithi base names (1..14 repeat in Shukla & Krishna; 15=Purnima, 30=Amavasya)
TITHI_NAMES_BASE: List[Tuple[str, str]] = [
    ("Pratipada", "ପ୍ରତିପଦା"),
    ("Dwitiya", "ଦ୍ୱିତୀୟା"),
    ("Tritiya", "ତୃତୀୟା"),
    ("Chaturthi", "ଚତୁର୍ଥୀ"),
    ("Panchami", "ପଞ୍ଚମୀ"),
    ("Shashthi", "ଷଷ୍ଠୀ"),
    ("Saptami", "ସପ୍ତମୀ"),
    ("Ashtami", "ଅଷ୍ଟମୀ"),
    ("Navami", "ନବମୀ"),
    ("Dashami", "ଦଶମୀ"),
    ("Ekadashi", "ଏକାଦଶୀ"),
    ("Dwadashi", "ଦ୍ୱାଦଶୀ"),
    ("Trayodashi", "ତ୍ରୟୋଦଶୀ"),
    ("Chaturdashi", "ଚତୁର୍ଦ୍ଦଶୀ"),
    ("Purnima", "ପୂର୍ଣ୍ଣିମା"),
    ("Amavasya", "ଅମାବାସ୍ୟା"),
]

PAKSHA_NAMES: Dict[str, Tuple[str, str]] = {
    "shukla": ("Shukla Paksha", "ଶୁକ୍ଳ ପକ୍ଷ"),
    "krishna": ("Krishna Paksha", "କୃଷ୍ଣ ପକ୍ଷ"),
}

NAKSHATRAS: List[Tuple[str, str]] = [
    ("Ashwini", "ଅଶ୍ୱିନୀ"),
    ("Bharani", "ଭରଣୀ"),
    ("Krittika", "କୃତ୍ତିକା"),
    ("Rohini", "ରୋହିଣୀ"),
    ("Mrigashira", "ମୃଗଶିରା"),
    ("Ardra", "ଆର୍ଦ୍ରା"),
    ("Punarvasu", "ପୁନର୍ବସୁ"),
    ("Pushya", "ପୁଷ୍ୟା"),
    ("Ashlesha", "ଅଶ୍ଳେଷା"),
    ("Magha", "ମଘା"),
    ("Purva Phalguni", "ପୂର୍ବାଫାଲ୍ଗୁନୀ"),
    ("Uttara Phalguni", "ଉତ୍ତରାଫାଲ୍ଗୁନୀ"),
    ("Hasta", "ହସ୍ତା"),
    ("Chitra", "ଚିତ୍ରା"),
    ("Swati", "ସ୍ୱାତୀ"),
    ("Vishakha", "ବିଶାଖା"),
    ("Anuradha", "ଅନୁରାଧା"),
    ("Jyeshtha", "ଜ୍ୟେଷ୍ଠା"),
    ("Mula", "ମୂଳା"),
    ("Purva Ashadha", "ପୂର୍ବାଷାଢ଼ା"),
    ("Uttara Ashadha", "ଉତ୍ତରାଷାଢ଼ା"),
    ("Shravana", "ଶ୍ରବଣା"),
    ("Dhanishta", "ଧନିଷ୍ଠା"),
    ("Shatabhisha", "ଶତଭିଷା"),
    ("Purva Bhadrapada", "ପୂର୍ବଭାଦ୍ରପଦ"),
    ("Uttara Bhadrapada", "ଉତ୍ତରଭାଦ୍ରପଦ"),
    ("Revati", "ରେବତୀ"),
]

YOGAS: List[Tuple[str, str]] = [
    ("Vishkambha", "ବିଷ୍କମ୍ଭ"),
    ("Priti", "ପ୍ରୀତି"),
    ("Ayushman", "ଆୟୁଷ୍ମାନ"),
    ("Saubhagya", "ସୌଭାଗ୍ୟ"),
    ("Shobhana", "ଶୋଭନ"),
    ("Atiganda", "ଅତିଗଣ୍ଡ"),
    ("Sukarma", "ସୁକର୍ମା"),
    ("Dhriti", "ଧୃତି"),
    ("Shula", "ଶୂଳ"),
    ("Ganda", "ଗଣ୍ଡ"),
    ("Vriddhi", "ବୃଦ୍ଧି"),
    ("Dhruva", "ଧ୍ରୁବ"),
    ("Vyaghata", "ବ୍ୟାଘାତ"),
    ("Harshana", "ହର୍ଷଣ"),
    ("Vajra", "ବଜ୍ର"),
    ("Siddhi", "ସିଦ୍ଧି"),
    ("Vyatipata", "ବ୍ୟତୀପାତ"),
    ("Variyan", "ବରୀୟାନ୍"),
    ("Parigha", "ପରିଘ"),
    ("Shiva", "ଶିବ"),
    ("Siddha", "ସିଦ୍ଧ"),
    ("Sadhya", "ସାଧ୍ୟ"),
    ("Shubha", "ଶୁଭ"),
    ("Shukla", "ଶୁକ୍ଳ"),
    ("Brahma", "ବ୍ରହ୍ମ"),
    ("Indra", "ଇନ୍ଦ୍ର"),
    ("Vaidhriti", "ବୈଧୃତି"),
]

KARANAS: Dict[str, Tuple[str, str]] = {
    "Bava": ("Bava", "ବବ"),
    "Balava": ("Balava", "ବାଳବ"),
    "Kaulava": ("Kaulava", "କୌଳବ"),
    "Taitila": ("Taitila", "ତୈତିଳ"),
    "Garaja": ("Garaja", "ଗରଜ"),
    "Vanija": ("Vanija", "ବଣିଜ"),
    "Vishti": ("Vishti (Bhadra)", "ବିଷ୍ଟି (ଭଦ୍ରା)"),
    "Shakuni": ("Shakuni", "ଶକୁନି"),
    "Chatushpada": ("Chatushpada", "ଚତୁଷ୍ପଦ"),
    "Naga": ("Naga", "ନାଗ"),
    "Kimstughna": ("Kimstughna", "କିଂସ୍ତୁଘ୍ନ"),
}

ODIA_DIGITS = str.maketrans("0123456789", "୦୧୨୩୪୫୬୭୮୯")

GREGORIAN_MONTHS_SHORT: List[Tuple[str, str]] = [
    ("Jan", "ଜାନୁ"),
    ("Feb", "ଫେବୃ"),
    ("Mar", "ମାର୍ଚ୍ଚ"),
    ("Apr", "ଏପ୍ରିଲ"),
    ("May", "ମଇ"),
    ("Jun", "ଜୁନ"),
    ("Jul", "ଜୁଲାଇ"),
    ("Aug", "ଅଗଷ୍ଟ"),
    ("Sep", "ସେପ୍ଟେ"),
    ("Oct", "ଅକ୍ଟୋ"),
    ("Nov", "ନଭେ"),
    ("Dec", "ଡିସେ"),
]


def to_odia_digits(value: int | str) -> str:
    """Convert ASCII digits (e.g. 1434) to Odia Unicode numerals (୧୪୩୪)."""
    return str(value).translate(ODIA_DIGITS)


# Curated simplified bilingual significance for key lunar days (AI-free)
TITHI_SIGNIFICANCE: Dict[int, Tuple[str, str]] = {
    1: (
        "Pratipada marks the beginning of the lunar fortnight, suitable for fresh starts and household prayers.",
        "ପ୍ରତିପଦା ଚନ୍ଦ୍ରପକ୍ଷର ପ୍ରଥମ ତିଥି, ନୂତନ ଆରମ୍ଭ ଏବଂ ଗୃହ ପୂଜା ପାଇଁ ଶୁଭ।",
    ),
    4: (
        "Chaturthi is dedicated to Lord Ganesha; Sankashti Chaturthi in Krishna Paksha is widely observed with fasting.",
        "ଚତୁର୍ଥୀ ଭଗବାନ ଗଣେଶଙ୍କୁ ସମର୍ପିତ; କୃଷ୍ଣ ପକ୍ଷର ସଙ୍କଟୀ ଚତୁର୍ଥୀରେ ଭକ୍ତମାନେ ବ୍ରତ ପାଳନ କରନ୍ତି।",
    ),
    8: (
        "Ashtami is associated with Devi worship and strength; Shukla Ashtami is considered auspicious for Durga prayers.",
        "ଅଷ୍ଟମୀ ଦେବୀ ଆରାଧନା ସହ ଜଡ଼ିତ; ଶୁକ୍ଳ ଅଷ୍ଟମୀରେ ମାଆ ଦୁର୍ଗାଙ୍କ ପୂଜା ବିଶେଷ ଶୁଭ।",
    ),
    11: (
        "Ekadashi is a sacred fasting observance dedicated to Lord Vishnu and Lord Jagannath, encouraging simplicity and devotion.",
        "ଏକାଦଶୀ ଭଗବାନ ବିଷ୍ଣୁ ଓ ମହାପ୍ରଭୁ ଶ୍ରୀଜଗନ୍ନାଥଙ୍କୁ ସମର୍ପିତ ଏକ ପବିତ୍ର ଉପବାସ ଓ ଭକ୍ତିର ତିଥି।",
    ),
    13: (
        "Trayodashi features Pradosha Sandhya in the evening, an auspicious time dedicated to Lord Shiva.",
        "ତ୍ରୟୋଦଶୀ ସନ୍ଧ୍ୟାରେ ପ୍ରଦୋଷ କାଳ ପାଳିତ ହୁଏ, ଯାହା ଭଗବାନ ଶିବଙ୍କ ପୂଜା ପାଇଁ ଅତ୍ୟନ୍ତ ପବିତ୍ର।",
    ),
    14: (
        "Chaturdashi (Krishna Paksha) is observed as Masika Shivaratri with evening lamps and prayers to Lord Shiva.",
        "କୃଷ୍ଣ ଚତୁର୍ଦଶୀ ମାସିକ ଶିବରାତ୍ରୀ ଭାବେ ପାଳିତ ହୁଏ, ଯେଉଁଥିରେ ଦୀପ ପ୍ରଜ୍ୱଳନ ଓ ଶିବ ଆରାଧନା କରାଯାଏ।",
    ),
    15: (
        "Purnima is the final lunar day of the waxing fortnight, when the moon appears full. Families offer prayers and prepare traditional pithas.",
        "ପୂର୍ଣ୍ଣିମା ହେଉଛି ଚନ୍ଦ୍ରମାସର ଶୁକ୍ଳ ପକ୍ଷର ଶେଷ ତିଥି, ଯେତେବେଳେ ଚନ୍ଦ୍ର ପୂର୍ଣ୍ଣ ଦେଖାଯାଏ। ଘରେ ପୂଜା ଓ ପାରମ୍ପରିକ ପିଠା ପ୍ରସ୍ତୁତ ହୁଏ।",
    ),
    30: (
        "Amavasya is the new moon day, a quiet occasion for ancestral remembrance (Pitru Tarpan) and temple lamps.",
        "ଅମାବାସ୍ୟା ନୂତନ ଚନ୍ଦ୍ର ତିଥି, ଯାହା ପିତୃପୁରୁଷଙ୍କ ସ୍ମରଣ ଓ ମନ୍ଦିରରେ ଦୀପଦାନ ପାଇଁ ପାଳିତ ହୁଏ।",
    ),
}
