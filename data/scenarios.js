window.SIBERLINGO_EXTRAS = {
  // Hand-crafted 2-sentence real-world cases (keyed by lowercase term)
  scenarios: {
    "xss": "Bir saldırgan, e-ticaret sitesindeki ürün yorum kutusuna zararlı JavaScript kodu yerleştirerek sayfayı açan kullanıcıların oturum çerezlerini kendi sunucusuna gönderdi. Tarayıcı tarafında çalışan bu enjeksiyon saldırısında hangi kavram devrede?",
    "sql injection": "Bir sızma testinde giriş formundaki kullanıcı adı alanına ' OR 1=1-- yazıldığında sistem parola doğrulamasını atlayarak yönetici hesabıyla oturum açtı. Veritabanı sorgusunu manipüle eden bu kritik zafiyet hangisidir?",
    "idor": "Hastane portalına kendi hesabıyla giren bir kullanıcı, adres çubuğundaki ?rapor_id=4120 parametresini 4121 olarak değiştirdiğinde başka bir hastanın tahlil sonucunu görüntüledi. Yetki kontrolü eksikliğinden doğan bu zafiyet hangisidir?",
    "csrf": "Banka hesabında oturumu açık olan bir çalışan, gelen bir bağlantıya tıkladığında tarayıcısı haberi olmadan arka planda başka bir hesaba para transferi isteği gönderdi. Kullanıcının mevcut oturumunu kötüye kullanan bu saldırı hangisidir?",
    "ssrf": "Bir web uygulamasındaki 'URL'den resim yükle' özelliğine http://169.254.169.254/latest/meta-data/ adresi verildiğinde sunucu kendi iç bulut meta verilerini saldırgana döndürdü. Sunucuyu iç ağa istek atmaya zorlayan bu açık hangisidir?",
    "backdoor": "Olay müdahalesi sırasında sistemde bilinen tüm zararlılar temizlenmesine rağmen saldırganın her gece gizli bir servis hesabı ve özel bir port üzerinden kimlik doğrulamayı atlayarak geri döndüğü görüldü. Sisteme bırakılan bu gizli erişim yolu hangisidir?",
    "reverse shell": "Güvenlik duvarı dışarıdan gelen tüm bağlantıları engellediği için saldırgan, ele geçirdiği sunucunun kendi bilgisayarına dışarı doğru bir komut satırı bağlantısı başlatmasını sağladı. Bu bağlantı tekniği hangisidir?",
    "bind shell": "Sızma testi sırasında hedef makinede 4444 numaralı port dinlemeye alındı ve test uzmanı kendi makinesinden doğrudan bu porta bağlanarak komut satırı erişimi elde etti. Bu teknik hangisidir?",
    "buffer overflow": "Eski bir C uygulamasında 64 baytlık kullanıcı adı alanına 300 baytlık veri gönderildiğinde program çöktü ve komşu bellek alanındaki dönüş adresi saldırganın koduyla değiştirildi. Bu bellek zafiyeti hangisidir?",
    "privilege escalation": "Hedef Linux sunucuya standart 'www-data' kullanıcısıyla sızan test uzmanı, hatalı yapılandırılmış bir SUID ikili dosyasını kullanarak 'root' yetkisine geçti. Bu saldırı aşaması hangisidir?",
    "lateral movement": "Saldırgan önce muhasebe birimindeki bir bilgisayarı ele geçirdi, ardından çaldığı kimlik bilgileriyle ağ içindeki dosya sunucusuna ve Domain Controller'a sıçradı. Ağ içinde yatay olarak yayılma aşaması hangisidir?",
    "pass-the-hash": "Saldırgan, ele geçirdiği Windows makinenin belleğinden kullanıcının açık parolasını kıramadı ancak NTLM özet değerini doğrudan kullanarak ağdaki diğer sunucularda oturum açtı. Bu kimlik saldırısı hangisidir?",
    "kerberoasting": "Active Directory ortamında standart bir kullanıcı hesabıyla servis hesaplarına ait TGS biletleri talep edildi ve bu biletler çevrimdışı ortamda kırılarak yüksek yetkili parolalar ele geçirildi. Bu AD saldırısı hangisidir?",
    "golden ticket": "Saldırgan, Domain Controller üzerindeki krbtgt hesabının parola özetini çalarak etki alanındaki herhangi bir kullanıcı adına yıllarca geçerli sahte TGT biletleri üretmeye başladı. Bu kalıcılık saldırısı hangisidir?",
    "dcsync": "Yetkili bir hesap ele geçirildikten sonra saldırgan, sanki başka bir Domain Controller gibi davranarak ana DC'den tüm kullanıcıların parola özetlerini replikasyon protokolüyle çekti. Bu saldırı tekniği hangisidir?",
    "alert fatigue": "SOC ekranına her vardiyada binlerce düşük öncelikli ve yanlış yapılandırılmış kuraldan uyarı düştüğü için analistler yoruldu ve aradaki gerçek bir fidye yazılımı alarmını gözden kaçırdı. Bu operasyonel risk hangisidir?",
    "dwell time": "Adli bilişim incelemesinde saldırganın şirketin ağına 12 Mart'ta sızdığı ancak SOC ekibinin bu ihlali ancak 29 Nisan'da fark ettiği belirlendi. Aradan geçen bu 48 günlük süre hangi metrikle ifade edilir?",
    "containment": "EDR ekranında bir finans bilgisayarında fidye yazılımı çalıştığı tespit edilir edilmez analist, diğer sunuculara yayılmasını önlemek için cihazın ağ bağlantısını anında izole etti. Olay müdahalesinin bu aşaması hangisidir?",
    "eradication": "Enfekte cihaz ağdan izole edildikten sonra güvenlik ekibi zararlı dosyaları, zamanlanmış görevleri ve saldırganın açtığı gizli kullanıcı hesaplarını sistemden tamamen temizledi. Bu aşama hangisidir?",
    "triage": "Vardiya başında SIEM kuyruğunda 45 yeni alarm gören SOC analisti, önce Domain Controller'daki kritik yetki yükseltme uyarısını inceleyip düşük öncelikli tarama uyarılarını sonraya bıraktı. Bu ilk sınıflandırma süreci hangisidir?",
    "dns sinkhole": "Bir iş istasyonunun bilinen bir C2 alan adına sürekli sorgu attığı görüldü; güvenlik ekibi bu alan adını kurum içindeki sahte bir IP'ye yönlendirerek zararlı iletişimi kesti. Bu savunma yöntemi hangisidir?",
    "false positive / false negative": "SIEM kuralı sistem yöneticisinin rutin yedekleme betiğini 'veri sızdırma saldırısı' diye alarm verdi, ancak aynı gün gerçekleşen gerçek bir brute-force denemesini hiç yakalayamadı. Bu iki hatalı tespit durumu hangisidir?",
    "arp spoofing": "Yerel ağdaki bir saldırgan, ağ geçidi (router) olduğunu iddia eden sahte yanıtlar yayınlayarak tüm çalışanların trafiğini önce kendi bilgisayarı üzerinden geçirmeye başladı. Katman 2'deki bu saldırı hangisidir?",
    "mitm": "Halka açık bir Wi-Fi ağında saldırgan, kullanıcı ile banka sunucusu arasına gizlice girerek iki tarafın birbirine gönderdiği verileri okudu ve değiştirdi. Bu saldırı modeli hangisidir?",
    "ddos": "Binlerce ele geçirilmiş IoT cihazından aynı saniyede kurumun web sunucusuna yoğun trafik gönderilerek meşru müşterilerin siteye erişimi tamamen kesildi. Bu saldırı türü hangisidir?",
    "phishing": "Çalışanlara 'Şifrenizin süresi doldu, hemen yenileyin' başlıklı, şirketin logosunu taklit eden sahte bir e-posta gönderilerek giriş bilgileri toplandı. Bu sosyal mühendislik saldırısı hangisidir?",
    "ransomware": "Bir çalışan sahte fatura ekini açtıktan 10 dakika sonra dosya sunucusundaki tüm belgelerin uzantısı değişti ve ekranda şifreyi çözmek için kripto para isteyen bir not belirdi. Bu zararlı türü hangisidir?",
    "zero-day": "Saldırganlar, yazılım üreticisinin henüz haberdar olmadığı ve hiçbir güvenlik yaması yayınlanmamış bir güvenlik açığını kullanarak kurum sunucusuna sızdı. Bu tür zafiyetler ne olarak adlandırılır?",
    "waf": "Web sunucusunun önüne yerleştirilen güvenlik katmanı, gelen HTTP isteklerindeki SQL enjeksiyonu ve XSS kalıplarını henüz uygulamaya ulaşmadan engelledi. Katman 7'de çalışan bu koruma hangisidir?",
    "ids / ips": "Ağ geçidinde çalışan sistem, şüpheli paket imzalarını yakalayıp yalnızca SOC ekibine alarm üretmek yerine saldırı trafiğini anlık olarak düşürerek engelledi. Bu tespit ve önleme ikilisi hangisidir?",
    "siem": "Güvenlik duvarı, Active Directory, Linux sunucuları ve e-posta ağ geçidinden gelen milyonlarca log tek bir merkezde toplanıp korelasyon kurallarıyla analiz ediliyor. Bu merkezi platform hangisidir?",
    "soar": "Phishing alarmı düştüğünde sistem otomatik olarak IP itibarını sorguluyor, zararlı eki siliyor ve kullanıcının oturumunu insan müdahalesi olmadan kapatıyor. Bu otomasyon platformu hangisidir?",
    "edr": "Kurumdaki dizüstü bilgisayarlardan birinde PowerShell üzerinden şüpheli bir bellek enjeksiyonu algılandı ve ajan yazılım işlemi anında sonlandırıp SOC paneline bildirdi. Uç noktadaki bu çözüm hangisidir?",
    "dlp": "Bir çalışan 50.000 müşterinin TC kimlik numarasını içeren Excel dosyasını kişisel Gmail hesabına eklemeye çalıştığında sistem aktarımı anında durdurdu. Bu güvenlik çözümü hangisidir?",
    "dmz": "Kurumun dışarıya açık web ve posta sunucuları, olası bir sızmada iç ağa doğrudan ulaşılmasını önlemek için iki güvenlik duvarı arasındaki izole ara ağa yerleştirildi. Bu ağ bölgesi hangisidir?",
    "vlan": "Aynı fiziksel ağ anahtarına (switch) bağlı olan Muhasebe, Misafir Wi-Fi ve Sunucu odası cihazları, birbirlerinin trafiğini göremeyecek şekilde mantıksal olarak ayrıldı. Bu teknoloji hangisidir?",
    "nat": "Ofisteki 150 bilgisayarın tamamı yerel ağda 192.168.1.x özel adreslerini kullanıyor ancak internete çıkarken tek bir genel IP adresine dönüştürülüyor. Bu çeviri mekanizması hangisidir?",
    "least privilege": "Stajyer olarak işe başlayan yeni bir çalışana tüm sunucularda yönetici hakkı vermek yerine yalnızca kendi test projesindeki klasörlere okuma yetkisi tanımlandı. Bu güvenlik ilkesi hangisidir?",
    "zero trust": "Çalışan ofis içindeki kablolu ağdan bağlansa bile sistem ona varsayılan olarak güvenmiyor; her uygulama erişiminde kimlik, cihaz sağlığı ve yetki yeniden doğrulanıyor. Bu mimari hangisidir?",
    "salting": "Aynı parolayı seçen iki farklı kullanıcının veritabanında aynı hash değerine sahip olmasını ve gökkuşağı tablosuyla kırılmasını önlemek için her parolaya özetlemeden önce rastgele veri eklendi. Bu teknik hangisidir?",
    "virtual patching": "Kritik bir web zafiyetinin kaynak kod yaması ancak 2 hafta sonra çıkabileceği için güvenlik ekibi, açığı sömüren istekleri WAF kuralıyla geçici olarak engelledi. Bu yöntem hangisidir?",
    "supply chain attack": "Saldırganlar hedef bankanın güçlü duvarlarını aşmak yerine, bankanın kullandığı güncelleme yazılımını üreten küçük tedarikçi firmaya sızıp güncelleme paketine zararlı kod ekledi. Bu saldırı hangisidir?",
    "ioc (indicator of compromise)": "Olay sonrası raporda saldırganın kullandığı zararlı IP adresi, SHA-256 dosya özeti ve C2 alan adı paylaşılarak diğer kurumların bunları engellemesi sağlandı. Bu adli izler genel olarak ne ad alır?",
    "mtls (mutual tls)": "İki mikroservis haberleşirken yalnızca sunucu değil, istemci de kendi dijital sertifikasını sunarak karşılıklı kimlik doğrulaması yaptı. Bu yüksek güvenlikli iletişim hangisidir?",
    "oauth 2.0": "Bir mobil uygulama, kullanıcının Google parolasını hiç görmeden yalnızca Google Takvim verilerini okuma yetkisi almak için yetkilendirme belirteci talep etti. Bu standart hangisidir?",
    "jwt (json web token)": "Kullanıcı giriş yaptıktan sonra sunucu, kimlik ve rol bilgilerini dijital olarak imzalanmış, nokta ile ayrılmış üç parçalı bir metin halinde tarayıcıya verdi. Bu standart hangisidir?",
    "cors": "Tarayıcı, a.com üzerinde çalışan bir JavaScript kodunun b.com API'sinden veri çekmesine izin vermeden önce sunucunun Access-Control-Allow-Origin başlığını kontrol etti. Bu tarayıcı mekanizması hangisidir?",
    "directory traversal": "Dosya indirme sayfasındaki ?file=rapor.pdf parametresi ?file=../../../../etc/passwd şeklinde değiştirildiğinde sunucunun sistem kullanıcı dosyası okundu. Bu zafiyet hangisidir?",
    "command injection": "Ağ testi yapan bir web aracında IP kutusuna '8.8.8.8; whoami' yazıldığında sunucu ping çıktısının hemen altında kendi işletim sistemi kullanıcısını da ekrana bastı. Bu zafiyet hangisidir?",
    "spf": "E-posta sunucusu, gelen iletinin gerçekten iddia edilen alan adının yetkili posta sunucusundan gönderilip gönderilmediğini DNS TXT kaydındaki IP listesine bakarak doğruladı. Bu protokol hangisidir?",
    "dkim": "Alıcı posta sunucusu, gelen e-postanın yolda değiştirilmediğini ve gönderen kuruma ait olduğunu doğrulamak için ileti başlığındaki kriptografik imzayı DNS'teki açık anahtarla kontrol etti. Bu mekanizma hangisidir?",
    "dmarc": "Alan adı sahibi, SPF ve DKIM doğrulamasından geçemeyen sahte e-postaların doğrudan reddedilmesi (reject) ve kendisine raporlanması için DNS politikası yayınladı. Bu standart hangisidir?",
    "chain of custody": "Adli bilişim uzmanı ele geçirilen diski kimin, ne zaman, hangi hash değeriyle teslim aldığını ve kime devrettiğini imzalı tutanakla kayıt altına aldı. Mahkemede delilin geçerliliğini koruyan bu süreç hangisidir?"
  },

  // Hand-crafted analogies & confusable-pair comparisons for Leech (3x consecutive fail) cards
  analogies: {
    "idor": {
      analogy: "Otelde 204 numaralı odanın kartını aldın ama kapı numarasını 205'e çevirip denediğinde otel resepsiyonu kimliğini sormadan 205'in kapısını da açıyor.",
      compareWith: "Backdoor",
      diff: "IDOR yetki kontrolü unutulduğu için başkasının verisine ID değiştirerek erişmektir; Backdoor ise sisteme sonradan gizlice girmek için bırakılan gizli kapıdır."
    },
    "backdoor": {
      analogy: "Hırsız eve girdikten sonra bir daha cam kırmamak için arka bahçe kapısının kilidini bozup kendine gizli bir yedek anahtar bırakır.",
      compareWith: "IDOR",
      diff: "Backdoor saldırganın gizli geri dönüş kapısıdır; IDOR ise uygulamadaki yetki kontrolü hatasıyla başkasının kaydını görmektir."
    },
    "xss": {
      analogy: "Kötü niyetli biri okul panosuna sihirli bir not asar; o notu okuyan her öğrencinin cüzdanındaki kimlik kartı gizlice kopyalanır.",
      compareWith: "CSRF",
      diff: "XSS'de saldırgan hedef siteye zararlı JavaScript kodu enjekte eder (siteye olan güveni sömürür); CSRF'de ise kod enjekte etmeden kurbanın tarayıcısına gizli istek attırır."
    },
    "csrf": {
      analogy: "İmza yetkisi olan müdürün masasına başka bir kağıdın arasına gizlice para transferi emri koyup fark ettirmeden imzalatmak gibidir.",
      compareWith: "XSS",
      diff: "CSRF kurbanın açık oturumunu kullanarak onun adına izinsiz işlem yaptırır; XSS ise doğrudan tarayıcıda zararlı betik çalıştırır."
    },
    "authentication": {
      analogy: "Havaalanı girişinde pasaportunu gösterip 'Ben gerçekten Ahmet'im' diye kimliğini kanıtlaman.",
      compareWith: "Authorization",
      diff: "Authentication 'Sen kimsin?' (Kimlik Doğrulama), Authorization ise 'Nereye girebilirsin?' (Yetkilendirme — örn. VIP salona giriş hakkı) sorusudur."
    },
    "authorization": {
      analogy: "Havaalanına girdikten sonra biletinin sadece Ekonomi sınıfına mı yoksa VIP Lounge'a mı izin verdiğinin kontrol edilmesi.",
      compareWith: "Authentication",
      diff: "Authorization yetki sınırını belirler; Authentication ise önce kişinin kim olduğunu doğrular."
    },
    "ids / ips": {
      analogy: "IDS evdeki alarm sensörüdür (hırsız girince sadece bağırır/bildirir); IPS ise hırsızı gördüğü an çelik kapıyı otomatik kilitleyen güvenlik görevlisidir.",
      compareWith: "Firewall",
      diff: "Firewall temel kurallarla (IP/port) kapıda bekler; IDS/IPS ise trafiğin içeriğindeki saldırı imzalarını ve davranışlarını analiz eder."
    },
    "reverse shell": {
      analogy: "İçerideki rehine, kapıdaki korumalar dışarıdan kimseyi sokmadığı için dışarıdaki suç ortağını telefonla kendisi arayıp talimat alır.",
      compareWith: "Bind Shell",
      diff: "Reverse Shell'de hedef makine saldırgana bağlanır (firewall aşmak için ideal); Bind Shell'de hedef port açar, saldırgan ona bağlanır."
    },
    "symmetric encryption": {
      analogy: "Ev kapısı kilidi gibidir: Kapıyı kilitlemek için de açmak için de birebir aynı anahtar kullanılır (çok hızlıdır ama anahtarı karşıya ulaştırmak risklidir).",
      compareWith: "Asymmetric Encryption",
      diff: "Simetrikte tek gizli anahtar vardır (AES); Asimetrikte açık anahtar (public) ve gizli anahtar (private) çifti vardır (RSA)."
    },
    "asymmetric encryption": {
      analogy: "Asma kilitli posta kutusu gibidir: Herkes kutunun kapağını kilitleyebilir (Public Key), ama içini sadece kendi anahtarı olan ev sahibi açabilir (Private Key).",
      compareWith: "Symmetric Encryption",
      diff: "Asimetrik şifreleme iki farklı anahtar kullanır ve anahtar değişimi için idealdir; Simetrik tek anahtar kullanır ve büyük verilerde çok daha hızlıdır."
    },
    "hashing": {
      analogy: "Meyveden meyve suyu sıkmak veya parmak izi almak gibidir: Parmak izinden kişinin kimliğini doğrulayabilirsin ama parmak izinden tekrar insanı geri oluşturamazsın.",
      compareWith: "Encryption",
      diff: "Hashing tek yönlüdür ve geri döndürülemez (SHA-256); Encryption ise anahtarla geri çözülebilir (AES)."
    },
    "containment": {
      analogy: "Binada yangın çıktığında önce yangın kapılarını kapatıp alevin diğer katlara sıçramasını durdurmak.",
      compareWith: "Eradication",
      diff: "Containment yayılımı durdurma/izolasyon aşamasıdır; Eradication ise yangını ve tüm kıvılcımları tamamen söndürüp temizleme aşamasıdır."
    },
    "eradication": {
      analogy: "Yangın kontrol altına alındıktan sonra binadaki tüm yanıcı kalıntıları ve gizli kıvılcımları tek tek temizlemek.",
      compareWith: "Containment",
      diff: "Eradication tehdidi kökünden yok etme aşamasıdır; Containment ise öncesinde hasarın büyümesini engelleyen izolasyon adımıdır."
    },
    "false positive / false negative": {
      analogy: "Yangın alarmının tost yanarken çalması False Positive (yanlış alarm); gerçek yangında hiç çalmaması ise False Negative (gözden kaçan tehlike) demektir.",
      compareWith: "Alert Fatigue",
      diff: "Çok fazla False Positive biriktiğinde SOC analistlerinde Alert Fatigue (uyarı yorgunluğu) oluşur ve bu da gerçek saldırıların (False Negative) kaçmasına yol açar."
    },
    "exploit": {
      analogy: "Zafiyet (Vulnerability) kapıdaki kırık kilitse, Exploit o kırık kilidi açmak için özel yapılmış maymuncuktur.",
      compareWith: "Payload",
      diff: "Exploit içeri girmek için açığı kullanan araçtır; Payload ise içeri girdikten sonra çalıştırılan asıl zararlı eylemdir (örn. fidye yazılımı veya ters kabuk)."
    },
    "payload": {
      analogy: "Bir füzenin (Exploit) hedefe kadar taşıyıp orada patlattığı savaş başlığıdır.",
      compareWith: "Exploit",
      diff: "Exploit hedefe sızma mekanizmasıdır; Payload ise sızma gerçekleşince çalıştırılan asıl koddur."
    },
    "ioc (indicator of compromise)": {
      analogy: "Hırsız evden çıktıktan sonra halıda kalan çamurlu ayak izi ve kırık cam parçasıdır (saldırının olduğunu kanıtlar).",
      compareWith: "IOA (Indicator of Attack)",
      diff: "IOC saldırı sonrası kalan adli izdir (IP, hash, domain); IOA ise saldırı tam o an gerçekleşirken görülen şüpheli davranıştır."
    },
    "rpo (recovery point objective)": {
      analogy: "Tezini yazarken en son ne zaman 'Kaydet' tuşuna bastığındır: Elektrik giderse en fazla kaç dakikalık emeğini kaybetmeyi göze alabilirsin?",
      compareWith: "RTO (Recovery Time Objective)",
      diff: "RPO tolere edilen maksimum veri kaybını (yedekleme sıklığı), RTO ise sistemin tekrar ayağa kalkması için maksimum kesinti süresini belirler."
    },
    "rto (recovery time objective)": {
      analogy: "Elektrik kesildiğinde jeneratörün en geç kaç dakika içinde devreye girip sistemi tekrar çalışır hale getirmesi gerektiğidir.",
      compareWith: "RPO (Recovery Point Objective)",
      diff: "RTO kesinti süresine odaklanır; RPO ise kaybedilebilecek veri miktarına (geriye dönük zaman aralığına) odaklanır."
    }
  }
};
