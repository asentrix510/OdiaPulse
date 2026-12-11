"""Reference dataset of all 30 districts of Odisha with Odia/English names and coordinates."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, List


@dataclass(frozen=True)
class OdishaDistrict:
    """Immutable metadata for one Odisha district."""

    slug: str
    name_en: str
    name_od: str
    hq_en: str
    hq_od: str
    region: str  # coastal | western | southern | northern | central
    lat: float
    lon: float
    aliases: tuple[str, ...] = ()


ODISHA_DISTRICTS: List[OdishaDistrict] = [
    OdishaDistrict("anugul", "Angul", "ଅନୁଗୁଳ", "Angul", "ଅନୁଗୁଳ", "central", 20.8409, 85.1016, ("anugul", "talcher")),
    OdishaDistrict("balangir", "Balangir", "ବଲାଙ୍ଗୀର", "Balangir", "ବଲାଙ୍ଗୀର", "western", 20.7011, 83.4846, ("bolangir", "titlagarh", "patnagarh")),
    OdishaDistrict("balasore", "Balasore", "ବାଲେଶ୍ୱର", "Balasore", "ବାଲେଶ୍ୱର", "coastal", 21.4934, 86.9135, ("baleswar", "baleshwar", "jaleswar", "soro")),
    OdishaDistrict("bargarh", "Bargarh", "ବରଗଡ଼", "Bargarh", "ବରଗଡ଼", "western", 21.3350, 83.6194, ("padampur", "barpali")),
    OdishaDistrict("bhadrak", "Bhadrak", "ଭଦ୍ରକ", "Bhadrak", "ଭଦ୍ରକ", "coastal", 21.0574, 86.4963, ("chandbali", "dhamra")),
    OdishaDistrict("boudh", "Boudh", "ବୌଦ୍ଧ", "Boudh", "ବୌଦ୍ଧ", "central", 20.8364, 84.3270, ("baudh",)),
    OdishaDistrict("cuttack", "Cuttack", "କଟକ", "Cuttack", "କଟକ", "coastal", 20.4625, 85.8830, ("katak", "athagarh", "banki", "choudwar")),
    OdishaDistrict("deogarh", "Deogarh", "ଦେବଗଡ଼", "Deogarh", "ଦେବଗଡ଼", "northern", 21.5370, 84.7289, ("debagarh",)),
    OdishaDistrict("dhenkanal", "Dhenkanal", "ଢେଙ୍କାନାଳ", "Dhenkanal", "ଢେଙ୍କାନାଳ", "central", 20.6505, 85.5980, ("kamakhyanagar", "hindol")),
    OdishaDistrict("gajapati", "Gajapati", "ଗଜପତି", "Paralakhemundi", "ପାରଳାଖେମୁଣ୍ଡି", "southern", 18.7844, 84.0888, ("paralakhemundi",)),
    OdishaDistrict("ganjam", "Ganjam", "ଗଞ୍ଜାମ", "Chhatrapur", "ଛତ୍ରପୁର", "southern", 19.3547, 85.0029, ("berhampur", "brahmapur", "chhatrapur", "gopalpur", "aska", "bhanjanagar")),
    OdishaDistrict("jagatsinghpur", "Jagatsinghpur", "ଜଗତସିଂହପୁର", "Jagatsinghpur", "ଜଗତସିଂହପୁର", "coastal", 20.2546, 86.1711, ("paradip", "paradeep")),
    OdishaDistrict("jajpur", "Jajpur", "ଯାଜପୁର", "Panikoili", "ପାଣିକୋଇଲି", "coastal", 20.8378, 86.3377, ("vyasanagar", "jajpur road", "kalinga nagar")),
    OdishaDistrict("jharsuguda", "Jharsuguda", "ଝାରସୁଗୁଡ଼ା", "Jharsuguda", "ଝାରସୁଗୁଡ଼ା", "western", 21.8554, 84.0062, ("brajrajnagar", "belpahar")),
    OdishaDistrict("kalahandi", "Kalahandi", "କଳାହାଣ୍ଡି", "Bhawanipatna", "ଭବାନୀପାଟଣା", "western", 19.9068, 83.1640, ("bhawanipatna", "kesinga", "junagarh")),
    OdishaDistrict("kandhamal", "Kandhamal", "କନ୍ଧମାଳ", "Phulbani", "ଫୁଲବାଣୀ", "southern", 20.4706, 84.2345, ("phulbani", "balliguda", "daringbadi")),
    OdishaDistrict("kendrapara", "Kendrapara", "କେନ୍ଦ୍ରାପଡ଼ା", "Kendrapara", "କେନ୍ଦ୍ରାପଡ଼ା", "coastal", 20.5015, 86.4222, ("pattamundai", "aul")),
    OdishaDistrict("kendujhar", "Keonjhar", "କେନ୍ଦୁଝର", "Kendujhar", "କେନ୍ଦୁଝର", "northern", 21.6290, 85.5817, ("kendujhar", "barbil", "jodaa", "anandapur")),
    OdishaDistrict("khordha", "Khordha", "ଖୋର୍ଦ୍ଧା", "Bhubaneswar", "ଭୁବନେଶ୍ୱର", "coastal", 20.2961, 85.8245, ("bhubaneswar", "bbsr", "khurda", "jatni")),
    OdishaDistrict("koraput", "Koraput", "କୋରାପୁଟ", "Koraput", "କୋରାପୁଟ", "southern", 18.8135, 82.7123, ("jeypore", "sunabeda", "damanjodi")),
    OdishaDistrict("malkangiri", "Malkangiri", "ମାଲକାନଗିରି", "Malkangiri", "ମାଲକାନଗିରି", "southern", 18.3436, 81.8825, ("kalimela",)),
    OdishaDistrict("mayurbhanj", "Mayurbhanj", "ମୟୂରଭଞ୍ଜ", "Baripada", "ବାରିପଦା", "northern", 21.9310, 86.7460, ("baripada", "rairangpur", "karanjia", "udala")),
    OdishaDistrict("nabarangpur", "Nabarangpur", "ନବରଙ୍ଗପୁର", "Nabarangpur", "ନବରଙ୍ଗପୁର", "southern", 19.2314, 82.5483, ("umerkot", "umarkote")),
    OdishaDistrict("nayagarh", "Nayagarh", "ନୟାଗଡ଼", "Nayagarh", "ନୟାଗଡ଼", "central", 20.1286, 85.0985, ("odagaon", "khandapada", "daspalla")),
    OdishaDistrict("nuapada", "Nuapada", "ନୂଆପଡ଼ା", "Nuapada", "ନୂଆପଡ଼ା", "western", 20.8087, 82.5335, ("khariar", "khariar road")),
    OdishaDistrict("puri", "Puri", "ପୁରୀ", "Puri", "ପୁରୀ", "coastal", 19.8135, 85.8312, ("konark", "pipili", "nimapada", "satyabadi")),
    OdishaDistrict("rayagada", "Rayagada", "ରାୟଗଡ଼ା", "Rayagada", "ରାୟଗଡ଼ା", "southern", 19.1712, 83.4163, ("gunupur", "bissam cuttack")),
    OdishaDistrict("sambalpur", "Sambalpur", "ସମ୍ବଲପୁର", "Sambalpur", "ସମ୍ବଲପୁର", "western", 21.4669, 83.9812, ("burla", "hirakud", "kuchinda")),
    OdishaDistrict("subarnapur", "Subarnapur", "ସୁବର୍ଣ୍ଣପୁର", "Sonepur", "ସୋନପୁର", "western", 20.8333, 83.9167, ("sonepur", "binka")),
    OdishaDistrict("sundargarh", "Sundargarh", "ସୁନ୍ଦରଗଡ଼", "Sundargarh", "ସୁନ୍ଦରଗଡ଼", "northern", 22.1167, 84.0333, ("rourkela", "rajgangpur", "bonai")),
]

DISTRICTS_BY_SLUG: Dict[str, OdishaDistrict] = {d.slug: d for d in ODISHA_DISTRICTS}
