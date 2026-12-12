"""Curated bilingual Daily Cultural Highlights for Odisha (zero AI)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import List


@dataclass(frozen=True)
class CulturalHighlight:
    """One curated Odia heritage, craft, culinary, or literary spotlight."""

    topic: str
    title_en: str
    title_od: str
    body_en: str
    body_od: str


CULTURAL_HIGHLIGHTS: List[CulturalHighlight] = [
    CulturalHighlight(
        topic="craft",
        title_en="Sambalpuri Ikat (Bandha)",
        title_od="ସମ୍ବଲପୁରୀ ବାନ୍ଧ କଳା",
        body_en="Handwoven across western Odisha using tie-dyed warp and weft threads, Sambalpuri Bandha sarees feature traditional motifs like shankha (conch), chakra (wheel), and phula (flower).",
        body_od="ପଶ୍ଚିମ ଓଡ଼ିଶାର ପାରମ୍ପରିକ ବାନ୍ଧ କଳାରେ ଶଙ୍ଖ, ଚକ୍ର ଓ ଫୁଲ ଆକୃତିର ଅନନ୍ୟ ବୁଣାଣୀ ବିଶ୍ୱପ୍ରସିଦ୍ଧ।",
    ),
    CulturalHighlight(
        topic="culinary",
        title_en="Chhena Poda of Nayagarh",
        title_od="ନୟାଗଡ଼ର ଛେନାପୋଡ଼",
        body_en="Odisha's beloved caramelized cottage-cheese dessert, slow-baked with jaggery or sugar, cardamom, and nuts—traditionally wrapped in sal leaves.",
        body_od="ଶାଳପତ୍ରରେ ପୋଡ଼ାଯାଇଥିବା ଛେନା, ଗୁଡ଼, ଅଳେଇଚ ଓ କାଜୁରେ ତିଆରି ଓଡ଼ିଶାର ଅନନ୍ୟ ମିଠା ଛେନାପୋଡ଼।",
    ),
    CulturalHighlight(
        topic="art",
        title_en="Raghurajpur Pattachitra",
        title_od="ରଘୁରାଜପୁରର ପଟ୍ଟଚିତ୍ର",
        body_en="Heritage scroll painting on tamarind-paste treated cloth using natural stone and mineral pigments, portraying Jagannath and mythological tales.",
        body_od="ତେନ୍ତୁଳି ମଞ୍ଜି ଅଠା ଓ ପ୍ରାକୃତିକ ରଙ୍ଗରେ କପଡ଼ା ପଟ୍ଟି ଉପରେ ଆଙ୍କାଯାଉଥିବା ଓଡ଼ିଶାର ପ୍ରାଚୀନ ଚିତ୍ରକଳା।",
    ),
    CulturalHighlight(
        topic="literature",
        title_en="Sarala Dasa & Odia Mahabharata",
        title_od="ଆଦିକବି ସାରଳା ଦାସ",
        body_en="The 15th-century poet Sarala Dasa composed the monumental Odia Mahabharata, shaping Odia literary identity in everyday spoken idiom.",
        body_od="ପଞ୍ଚଦଶ ଶତାବ୍ଦୀର ଆଦିକବି ସାରଳା ଦାସ ଲୋକଭାଷାରେ ଓଡ଼ିଆ ମହାଭାରତ ରଚନା କରି ଓଡ଼ିଆ ସାହିତ୍ୟକୁ ସମୃଦ୍ଧ କରିଥିଲେ।",
    ),
    CulturalHighlight(
        topic="culinary",
        title_en="Pakhala — Odisha's Cooling Comfort",
        title_od="ଓଡ଼ିଆଙ୍କ ପ୍ରାଣ ପଖାଳ",
        body_en="Lightly fermented rice soaked in water, paired with roasted vegetables, badichura, and sag—celebrated statewide on Pakhala Dibasa (March 20).",
        body_od="ଦହି ବା ପାଣି ପଖାଳ ସହ ବଡ଼ିଚୂରା, ଶାଗ ଓ ଭଜା — ଓଡ଼ିଶାର ପ୍ରତିଟି ଘରର ସ୍ନେହଭରା ପାରମ୍ପରିକ ଆହାର।",
    ),
    CulturalHighlight(
        topic="music_dance",
        title_en="Odissi Classical Dance",
        title_od="ଓଡ଼ିଶୀ ଶାସ୍ତ୍ରୀୟ ନୃତ୍ୟ",
        body_en="Rooted in the temple sculptures of Konark and Bhubaneswar, Odissi blends Tribhangi grace with soulful Gita Govinda abhinaya.",
        body_od="କୋଣାର୍କ ଓ ଭୁବନେଶ୍ୱରର ମନ୍ଦିର ଭାସ୍କର୍ଯ୍ୟରୁ ଉତ୍ପନ୍ନ ଓଡ଼ିଶୀ ନୃତ୍ୟ ତ୍ରିଭଙ୍ଗୀ ଓ ଗୀତଗୋବିନ୍ଦ ଅଭିନୟ ପାଇଁ ପ୍ରସିଦ୍ଧ।",
    ),
    CulturalHighlight(
        topic="tradition",
        title_en="Jhoti Chita (Floor & Wall Art)",
        title_od="ଝୋଟି ଚିତା",
        body_en="Hand-drawn auspicious patterns using rice-flour paste (pithau) by women across Odisha during festivals, Thursdays of Margashira, and weddings.",
        body_od="ଅରୁଆ ଚାଉଳ ପିଠଉରେ ମାର୍ଗଶିର ଗୁରୁବାର ଓ ପର୍ବପର୍ବାଣିରେ ମହିଳାମାନେ ଅଙ୍କନ କରୁଥିବା ମଙ୍ଗଳମୟ ଝୋଟି ଚିତା।",
    ),
    CulturalHighlight(
        topic="heritage",
        title_en="Chilika Lagoon & Nalabana",
        title_od="ଚିଲିକା ହ୍ରଦ",
        body_en="Asia's largest brackish-water lagoon along Puri, Khordha, and Ganjam, sheltering migratory birds and Irrawaddy dolphins every winter.",
        body_od="ପୁରୀ, ଖୋର୍ଦ୍ଧା ଓ ଗଞ୍ଜାମ ଉପକୂଳରେ ଅବସ୍ଥିତ ଏସିଆର ବୃହତ୍ତମ ଲୁଣିହ୍ରଦ ଚିଲିକା — ବିଦେଶାଗତ ପକ୍ଷୀଙ୍କ ଆଶ୍ରୟସ୍ଥଳୀ।",
    ),
    CulturalHighlight(
        topic="craft",
        title_en="Cuttack Tarakasi (Silver Filigree)",
        title_od="କଟକର ତାରକସି କାମ",
        body_en="Exquisite fine-silver wire artistry over 500 years old, renowned for delicate jewellery and Durga Puja Chandi Medha.",
        body_od="୫୦୦ ବର୍ଷରୁ ଅଧିକ ପ୍ରାଚୀନ କଟକର ସୂକ୍ଷ୍ମ ରୂପା ତାରକସି କଳା ଓ ଦୁର୍ଗାପୂଜାର ଚାନ୍ଦିମେଢ଼।",
    ),
    CulturalHighlight(
        topic="culinary",
        title_en="Manda & Enduri Pitha",
        title_od="ମଣ୍ଡା ଓ ଏଣ୍ଡୁରି ପିଠା",
        body_en="Steamed rice-flour delicacies stuffed with sweetened coconut and chhena; Enduri Pitha carries the unmistakable aroma of fresh turmeric leaves.",
        body_od="ନଡ଼ିଆ ଓ ଛେନା ପୁର ଦିଆ ଭାତପିଠା — ବିଶେଷକରି ହଳଦୀପତ୍ର ବାସ୍ନାରେ ତିଆରି ଏଣ୍ଡୁରି ପିଠା ଓଡ଼ିଆଙ୍କ ଅତି ପ୍ରିୟ।",
    ),
]
