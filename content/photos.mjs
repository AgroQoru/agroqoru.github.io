// Editorial selections are independent from the generated WebP manifest.
function photo(id, category, enAlt, enCaption, azAlt, azCaption, position = '50% 50%') {
  return { id, category, position, en: { alt: enAlt, caption: enCaption }, az: { alt: azAlt, caption: azCaption } };
}

export const photos = [
  photo('hero', 'samples', 'Həsən Həbibzadə bends toward ferns in a grassy clearing surrounded by wooded hills', 'Fern sampling in rural Azerbaijan', 'Həsən Həbibzadə meşəli təpələrin əhatəsindəki çəmənlikdə qıjılara tərəf əyilir', 'Azərbaycanın kənd bölgəsində qıjı nümunələrinin toplanması', '50% 55%'),
  photo('talk-farmers', 'people', 'The founder with a local farmer during fieldwork', 'A conversation with a local farmer', 'Təsisçi sahə işi zamanı yerli fermerlə birlikdə', 'Yerli fermerlə söhbət'),
  photo('talk-field', 'people', 'The founder and a farmer talking at the field site', 'Learning about harvest storage from a farmer', 'Təsisçi sahədə fermerlə söhbət edir', 'Məhsulun saxlanması barədə fermerdən öyrənərkən'),
  photo('chestnut-area', 'methods', 'A layer of dried ferns at the storage site near a corrugated wall and shovel', 'Overview of the fern-covered storage area', 'Dalğalı metal divarın və belin yanında qurumuş qıjı qatı', 'Qıjı ilə örtülmüş saxlanma yerinin ümumi görünüşü'),
  photo('chestnut-cover', 'methods', 'Exposed spiny chestnut burrs between dried and green fern leaves', 'Chestnut burrs visible through the fern covering', 'Quru və yaşıl qıjı yarpaqlarının arasında görünən tikanlı şabalıd qabıqları', 'Qıjı örtüyünün arasında görünən tikanlı şabalıd qabıqları'),
  photo('observe-storage', 'methods', 'Həsən crouches near the fern covering to examine a chestnut burr', 'Examining a chestnut burr beside the storage area', 'Həsən qıjı örtüyünün kənarında çömbəlib şabalıdın tikanlı qabığına baxır', 'Saxlanma yerinin yanında şabalıdın tikanlı qabığına baxış'),
  photo('sample-field', 'samples', 'Həsən bends to collect a fern sample on a hillside', 'Collecting fern samples', 'Həsən yamacda qıjı nümunəsi toplamaq üçün əyilir', 'Qıjı nümunələri toplanarkən'),
  photo('chestnuts', 'methods', 'Dried fern fronds cover a mound next to a corrugated wall', 'The fern covering at the chestnut storage site', 'Dalğalı metal divarın yanında yığının üzərini qurumuş qıjı yarpaqları örtür', 'Şabalıdın saxlandığı yerdə qıjı örtüyü'),
  photo('sample-detail', 'samples', 'Həsən reaches into a patch of ferns at the field site', 'Selecting a fern sample', 'Həsən sahədə qıjıların arasından nümunə seçir', 'Qıjı nümunəsi seçilərkən'),
  photo('observe-field', 'methods', 'Observation of the traditional method during the visit', 'Recording the storage practice', 'Səfər zamanı ənənəvi üsulun müşahidəsi', 'Saxlanma üsulu sənədləşdirilərkən'),
  photo('cover-detail', 'methods', 'A cluster of brown chestnut burrs exposed beneath the fern covering', 'Chestnut burrs beneath the fern covering', 'Qıjı örtüyünün altında görünən bir dəstə qəhvəyi tikanlı şabalıd qabığı', 'Qıjı örtüyünün altındakı tikanlı şabalıd qabıqları'),
  photo('method-field', 'methods', 'A farmer bends over the fern-covered storage area while Həsən watches', 'A farmer shows the fern-covered storage area', 'Fermer qıjı ilə örtülmüş saxlanma yerinə əyilir, Həsən isə baxır', 'Fermer qıjı ilə örtülmüş saxlanma yerini göstərir'),
  photo('rural-setting', 'landscape', 'Sunlight falls on trees and low vegetation at the rural field site', 'Trees around the field site', 'Kənd ərazisində günəş işığı ağacların və alçaq bitkilərin üzərinə düşür', 'Sahənin ətrafındakı ağaclar'),
  photo('rural-landscape', 'landscape', 'A tree-lined path and buildings near the field site', 'A path near the field site', 'Sahənin yaxınlığında ağaclı yol və tikililər', 'Sahənin yaxınlığındakı yol'),
  photo('founder', 'people', 'Həsən Həbibzadə, founder of AgroQoru, during fieldwork', 'Həsən Həbibzadə during AgroQoru fieldwork', 'AgroQoru-nun təsisçisi Həsən Həbibzadə sahə işi zamanı', 'Həsən Həbibzadə AgroQoru-nun sahə işi zamanı'),
];

export const gallery = [
  'talk-farmers', 'observe-storage', 'sample-field', 'cover-detail', 'rural-landscape', 'method-field',
  'sample-detail', 'chestnut-area', 'rural-setting',
];

