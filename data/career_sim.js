window.SIBERLINGO_CAREER = {
  defaultPlayerName: "Naimenur",
  companyName: "NovaTelecom SOC",
  ranks: [
    { level: 1, title: "Intern", badge: "🌱", minMissions: 0 },
    { level: 2, title: "Junior SOC Analyst", badge: "🛡️", minMissions: 1 },
    { level: 3, title: "SOC Analyst", badge: "🔍", minMissions: 2 },
    { level: 4, title: "Senior SOC Analyst", badge: "⚡", minMissions: 3 },
    { level: 5, title: "Incident Responder", badge: "🚨", minMissions: 4 },
    { level: 6, title: "Security Team Lead", badge: "🧭", minMissions: 5 },
    { level: 7, title: "Security Manager", badge: "🏛️", minMissions: 6 },
    { level: 8, title: "CISO", badge: "👑", minMissions: 7 }
  ],
  missions: [
    {
      id: "day-1",
      day: 1,
      requiredRank: "Intern",
      nextRank: "Junior SOC Analyst",
      title: "First Day at Work — Suspicious Logins",
      subtitle: "Şüpheli giriş denemelerini SIEM loglarından analiz et ve yöneticini bilgilendir.",
      xpReward: 60,
      managerName: "Alex Rivera",
      managerRole: "SOC Team Lead",
      managerMessage:
        "Good morning, {NAME}. We have detected several suspicious login attempts. Could you review the security logs?",
      managerMessageTr:
        "Günaydın {NAME}. Birkaç şüpheli oturum açma denemesi tespit ettik. Güvenlik kayıtlarını inceleyebilir misin?",
      comprehensionQ: {
        question: "Yöneticin Alex senden tam olarak ne yapmanı istiyor?",
        options: [
          "Yeni bir güvenlik duvarı satın almanı",
          "Şüpheli giriş denemeleri için güvenlik loglarını incelemeni",
          "Tüm çalışanların bilgisayarlarını formatlamanı",
          "Şirketin web sitesini güncellemeni"
        ],
        correctIdx: 1
      },
      vocab: [
        { en: "suspicious", tr: "şüpheli", note: "Normal davranıştan sapan, riskli görünen" },
        { en: "login attempt", tr: "oturum açma denemesi", note: "Sisteme giriş yapma girişimi" },
        { en: "review", tr: "incelemek / gözden geçirmek", note: "Log veya raporu detaylı kontrol etmek" },
        { en: "security logs", tr: "güvenlik kayıtları", note: "SIEM/Event Viewer üzerindeki olay kayıtları" },
        { en: "brute force", tr: "kaba kuvvet saldırısı", note: "Çok sayıda parola denemesiyle giriş yapmaya çalışma" },
        { en: "source IP", tr: "kaynak IP adresi", note: "Saldırının veya isteğin geldiği IP adresi" }
      ],
      logsTitle: "SIEM — Windows Security Event Logs (DC-01)",
      logs: [
        "2026-12-27 08:14:02 | EventID=4625 | FAILED_LOGIN  | User=admin_finance | SrcIP=185.220.101.44 | Reason=BadPassword",
        "2026-12-27 08:14:04 | EventID=4625 | FAILED_LOGIN  | User=admin_finance | SrcIP=185.220.101.44 | Reason=BadPassword",
        "2026-12-27 08:14:06 | EventID=4625 | FAILED_LOGIN  | User=admin_finance | SrcIP=185.220.101.44 | Reason=BadPassword",
        "2026-12-27 08:14:09 | EventID=4625 | FAILED_LOGIN  | User=admin_finance | SrcIP=185.220.101.44 | Reason=BadPassword",
        "2026-12-27 08:14:15 | EventID=4624 | SUCCESS_LOGIN | User=admin_finance | SrcIP=185.220.101.44 | LogonType=10 (RDP)"
      ],
      logQuestions: [
        {
          q: "Loglara göre saldırı hangi kaynak IP (Source IP) adresinden geliyor?",
          options: ["192.168.1.10", "185.220.101.44", "10.0.0.5", "8.8.8.8"],
          correctIdx: 1,
          hint: "Log satırlarındaki 'SrcIP=' alanına bak."
        },
        {
          q: "Son satırdaki EventID=4624 (SUCCESS_LOGIN) ne anlama geliyor?",
          options: [
            "Saldırgan başarısız olup vazgeçti",
            "Sunucu yeniden başlatıldı",
            "Saldırgan 4 başarısız denemenin ardından RDP ile başarıyla giriş yaptı!",
            "Yedekleme tamamlandı"
          ],
          correctIdx: 2,
          hint: "4625 başarısız giriş, 4624 başarılı giriş demektir."
        }
      ],
      replyPrompt: "Yöneticin Alex'e logları incelediğini, şüpheli giriş denemelerini doğruladığını ve kaynağın 185.220.101.44 olduğunu bildiren kısa bir İngilizce cevap yaz.",
      replyKeywords: ["logs", "suspicious", "185.220.101.44"],
      replyTemplate: "Hi Alex, I reviewed the security logs and confirmed suspicious login attempts from 185.220.101.44 targeting admin_finance.",
      reportPrompt: "SOC biletine kısa bir İngilizce olay raporu yaz (hedef hesap, brute force girişimi, başarılı giriş ve önerilen aksiyon: IP engelleme / şifre sıfırlama).",
      reportKeywords: ["brute force", "admin_finance", "block"],
      modelReport:
        "Incident Report: Multiple failed login attempts (Event ID 4625) indicating a brute force attack targeted admin_finance from source IP 185.220.101.44, followed by a successful RDP login (Event ID 4624). Recommended immediate action: block 185.220.101.44 on the firewall, disable/reset admin_finance credentials, and isolate the affected host."
    },
    {
      id: "day-2",
      day: 2,
      requiredRank: "Junior SOC Analyst",
      nextRank: "SOC Analyst",
      title: "Phishing Email Triage",
      subtitle: "Şüpheli bir e-postanın başlıklarını (SPF/DKIM/DMARC) incele ve karantinaya al.",
      xpReward: 70,
      managerName: "Alex Rivera",
      managerRole: "SOC Team Lead",
      managerMessage:
        "Hi {NAME}, finance users reported a suspicious invoice email. Please check the email headers and verify if it is phishing.",
      managerMessageTr:
        "Selam {NAME}, finans ekibi şüpheli bir fatura e-postası bildirdi. Lütfen e-posta başlıklarını kontrol et ve oltalama olup olmadığını doğrula.",
      comprehensionQ: {
        question: "Yöneticin senden neyi doğrulamanı istiyor?",
        options: [
          "Faturanın ödenip ödenmediğini",
          "E-posta başlıklarını inceleyip phishing olup olmadığını",
          "Yeni e-posta hesabı açmanı",
          "Sunucu disk alanını kontrol etmeni"
        ],
        correctIdx: 1
      },
      vocab: [
        { en: "email header", tr: "e-posta başlığı", note: "Gönderici IP, SPF, DKIM gibi teknik izleri tutar" },
        { en: "spoofed", tr: "taklit edilmiş / sahte", note: "Gerçek kurum gibi görünen sahte gönderici" },
        { en: "quarantine", tr: "karantinaya almak", note: "Zararlı e-postayı gelen kutusundan izole etmek" },
        { en: "attachment", tr: "e-posta eki", note: "Mail ile gönderilen dosya (örn. .xlsm, .zip)" },
        { en: "verify", tr: "doğrulamak", note: "Bir durumun gerçekliğini kanıtlamak" }
      ],
      logsTitle: "Email Gateway — Message Header Analysis",
      logs: [
        "From: billing@novatelecom-pay.com (Display: NovaTelecom Billing)",
        "Return-Path: bounce@evil-mailer-99.ru",
        "Received-SPF: FAIL (domain of novatelecom-pay.com does not designate 91.204.55.12)",
        "Authentication-Results: spf=fail; dkim=none; dmarc=fail",
        "Attachment: Invoice_2026.xlsm (SHA256: e3b0c4... [Macro Detected])"
      ],
      logQuestions: [
        {
          q: "SPF, DKIM ve DMARC sonuçlarına göre bu e-posta güvenilir mi?",
          options: [
            "Evet, hepsi PASS olmuş",
            "Hayır; SPF ve DMARC FAIL, DKIM yok ve ekte makro tespit edilmiş",
            "Sadece dosya boyutu büyük",
            "Bilinmiyor"
          ],
          correctIdx: 1,
          hint: "Authentication-Results satırına bak."
        },
        {
          q: "Ekteki 'Invoice_2026.xlsm' dosyası için ilk SOC aksiyonu ne olmalı?",
          options: [
            "Açıp içinde ne yazdığına bakmak",
            "E-postayı karantinaya alıp gönderici IP/domaini engellemek",
            "Tüm şirkete iletmek",
            "Görmezden gelmek"
          ],
          correctIdx: 1,
          hint: "Zararlı ekleri kullanıcı kutularından izole etmemiz gerekir."
        }
      ],
      replyPrompt: "Alex'e e-postanın SPF/DMARC kontrollerinden kaldığını ve phishing olduğunu doğrulayan kısa bir İngilizce cevap yaz.",
      replyKeywords: ["phishing", "fail", "quarantine"],
      replyTemplate: "Hi Alex, I checked the email headers. SPF and DMARC both fail, confirming this is a phishing email. I recommend moving it to quarantine immediately.",
      reportPrompt: "Kısa bir İngilizce Phishing Triage raporu yaz (lookalike domain, SPF/DMARC fail, macro attachment, quarantine).",
      reportKeywords: ["phishing", "header", "quarantine"],
      modelReport:
        "Phishing Triage Report: Header analysis of the reported invoice email confirmed SPF and DMARC failures with a spoofed sender domain. The malicious macro attachment (Invoice_2026.xlsm) was quarantined across all mailboxes and the sender domain was blocked."
    },
    {
      id: "day-3",
      day: 3,
      requiredRank: "SOC Analyst",
      nextRank: "Senior SOC Analyst",
      title: "Web API Attack — IDOR & SQLi",
      subtitle: "WAF ve Web erişim loglarında IDOR ile SQL enjeksiyonu girişimlerini ayıkla.",
      xpReward: 80,
      managerName: "Elena Vance",
      managerRole: "Detection Engineering Lead",
      managerMessage:
        "Hello {NAME}, our WAF triggered alerts on the customer billing API. Can you check if any data was exposed?",
      managerMessageTr:
        "Merhaba {NAME}, WAF müşteri fatura API'sinde alarmlar üretti. Herhangi bir verinin ifşa olup olmadığını kontrol edebilir misin?",
      comprehensionQ: {
        question: "Elena hangi kritik sorunun cevabını istiyor?",
        options: [
          "API'nin tasarım rengini",
          "Müşteri fatura API'sinden herhangi bir verinin sızıp sızmadığını",
          "Yeni geliştirici işe alınıp alınmayacağını",
          "SSL sertifikasının fiyatını"
        ],
        correctIdx: 1
      },
      vocab: [
        { en: "exposed", tr: "ifşa olmuş / açığa çıkmış", note: "Yetkisiz erişime açık kalmış veri" },
        { en: "endpoint", tr: "uç nokta / API adresi", note: "Web uygulamasının istek kabul ettiği URL" },
        { en: "status code", tr: "HTTP durum kodu", note: "200 (Başarılı), 403 (Engellendi)" },
        { en: "virtual patching", tr: "sanal yamalama", note: "WAF kuralıyla geçici koruma sağlama" },
        { en: "mitigate", tr: "riski/etkiyi azaltmak", note: "Saldırıyı durdurmak veya etkisini düşürmek" }
      ],
      logsTitle: "WAF & Reverse Proxy Access Logs",
      logs: [
        "10:21:03 | IP=45.92.11.7 | GET /api/v1/invoice?id=1001' OR 1=1-- | Status=403 | WAF=BLOCKED (SQLi)",
        "10:22:10 | IP=45.92.11.7 | GET /api/v1/invoice?id=1002 | User=u_1001 | Status=200 | Size=4820B",
        "10:22:11 | IP=45.92.11.7 | GET /api/v1/invoice?id=1003 | User=u_1001 | Status=200 | Size=4910B",
        "10:22:12 | IP=45.92.11.7 | GET /api/v1/invoice?id=1004 | User=u_1001 | Status=200 | Size=4750B"
      ],
      logQuestions: [
        {
          q: "SQL Injection girişimine ne oldu, ancak 10:22'deki isteklerde ne gerçekleşti?",
          options: [
            "SQLi başarılı oldu, diğerleri engellendi",
            "SQLi WAF tarafından engellendi (403), ama u_1001 kullanıcısı ID değiştirerek başkasının faturalarını (IDOR) 200 OK ile çekti!",
            "Hiçbir veri sızmadı",
            "Sunucu çöktü (500)"
          ],
          correctIdx: 1,
          hint: "Status=403 engellendi, Status=200 veri başarıyla döndü demektir."
        },
        {
          q: "Bu loglardaki 1002, 1003, 1004 faturalarının çekilmesi hangi OWASP zafiyetidir?",
          options: ["XSS", "IDOR (Broken Object Level Authorization)", "DDoS", "ARP Spoofing"],
          correctIdx: 1,
          hint: "Başka kullanıcıların nesne kimliklerini (ID) değiştirerek erişim sağlandı."
        }
      ],
      replyPrompt: "Elena'ya SQLi'nin engellendiğini ancak IDOR zafiyetiyle müşteri faturalarının ifşa olduğunu bildiren kısa bir İngilizce yanıt yaz.",
      replyKeywords: ["idor", "exposed", "200"],
      replyTemplate: "Hi Elena, the SQL injection attempt was blocked by WAF (403), but user u_1001 exploited an IDOR flaw and exposed other invoices with HTTP 200 responses.",
      reportPrompt: "Kısa bir İngilizce Web API olay raporu yaz (IDOR, endpoint, exposed data, remediation/authorization check).",
      reportKeywords: ["idor", "endpoint", "authorization"],
      modelReport:
        "Web API Incident Report: While WAF blocked an initial SQLi attempt on /api/v1/invoice, the attacker exploited an IDOR vulnerability to access unauthorized customer invoices (HTTP 200). Recommended remediation: revoke the attacker's session, enforce strict server-side authorization checks, and apply temporary rate limiting."
    },
    {
      id: "day-4",
      day: 4,
      requiredRank: "Senior SOC Analyst",
      nextRank: "Incident Responder",
      title: "Active Directory — Kerberoasting Alert",
      subtitle: "Domain Controller loglarında anormal TGS taleplerini ve yanal hareketi yakala.",
      xpReward: 90,
      managerName: "Elena Vance",
      managerRole: "Detection Engineering Lead",
      managerMessage:
        "{NAME}, our SIEM fired a high-severity Active Directory alert on DC-01. Could you investigate potential Kerberoasting and lateral movement?",
      managerMessageTr:
        "{NAME}, SIEM sistemimiz DC-01 üzerinde yüksek kritiklikte bir Active Directory alarmı üretti. Olası Kerberoasting ve yanal hareketi araştırabilir misin?",
      comprehensionQ: {
        question: "Bu görevde hangi iki saldırı tekniğini araştırman gerekiyor?",
        options: [
          "Phishing ve Clickjacking",
          "Kerberoasting ve Lateral Movement (Yanal Hareket)",
          "DNS Sinkhole ve NAT",
          "Backup ve Snapshot"
        ],
        correctIdx: 1
      },
      vocab: [
        { en: "high-severity", tr: "yüksek kritiklikte", note: "Acil müdahale gerektiren alarm seviyesi" },
        { en: "investigate", tr: "araştırmak / incelemek", note: "Alarmın kök nedenini detaylı analiz etmek" },
        { en: "service account", tr: "servis hesabı", note: "Arka plan uygulamalarının kullandığı AD hesabı" },
        { en: "lateral movement", tr: "yanal hareket", note: "Ağ içindeki diğer sunuculara sıçrama" },
        { en: "credential", tr: "kimlik bilgisi", note: "Kullanıcı adı, parola veya hash/bilet" }
      ],
      logsTitle: "SIEM — Active Directory & SMB Telemetry",
      logs: [
        "14:05:11 | EventID=4769 | TGS_REQ | Account=m.kaya | Service=MSSQLSvc/db01 | TicketEncryption=0x17 (RC4)",
        "14:05:12 | EventID=4769 | TGS_REQ | Account=m.kaya | Service=HTTP/intranet | TicketEncryption=0x17 (RC4)",
        "14:05:13 | EventID=4769 | TGS_REQ | Account=m.kaya | Service=BackupSvc/fs01 | TicketEncryption=0x17 (RC4)",
        "14:19:40 | SMB_CONNECT | Src=WKSTN-42 (m.kaya) -> Dst=DB-01 (445/TCP) | Auth=svc_sql_prod"
      ],
      logQuestions: [
        {
          q: "14:05'te m.kaya hesabının saniyeler içinde 3 farklı servis için RC4 (0x17) TGS bileti istemesi neyin göstergesidir?",
          options: ["Normal ofis kullanımı", "Kerberoasting saldırısı", "DHCP yenileme", "Yazıcı kurulumu"],
          correctIdx: 1,
          hint: "Zayıf RC4 şifrelemeli çoklu Event ID 4769 talepleri Kerberoasting'in klasik imzasıdır."
        },
        {
          q: "14:19'da WKSTN-42 makinesinden DB-01 sunucusuna 'svc_sql_prod' hesabıyla SMB bağlantısı kurulması neyi kanıtlar?",
          options: [
            "Saldırgan servis hesabının parolasını kırıp yanal hareket (Lateral Movement) yaptı",
            "Veritabanı yedeği alındı",
            "Hiçbir şey olmadı",
            "False Positive"
          ],
          correctIdx: 0,
          hint: "Önce servis bileti alındı, 14 dakika sonra o servis hesabıyla DB-01'e geçildi."
        }
      ],
      replyPrompt: "Elena'ya Kerberoasting'i (Event ID 4769 RC4) ve DB-01'e yanal hareketi doğrulayan kısa bir İngilizce cevap yaz.",
      replyKeywords: ["kerberoasting", "lateral movement", "4769"],
      replyTemplate: "Hi Elena, I confirmed Kerberoasting via multiple RC4 Event ID 4769 requests from m.kaya, followed by lateral movement to DB-01 using svc_sql_prod.",
      reportPrompt: "Kısa bir İngilizce AD olay raporu yaz (Kerberoasting, lateral movement, containment/reset credentials).",
      reportKeywords: ["kerberoasting", "lateral movement", "reset"],
      modelReport:
        "Active Directory Incident Report: Account m.kaya executed a Kerberoasting attack (Event ID 4769, RC4) and subsequently performed lateral movement to DB-01 using compromised service account svc_sql_prod. Actions: isolate WKSTN-42, reset credentials for m.kaya and svc_sql_prod, and migrate service accounts to gMSA."
    },
    {
      id: "day-5",
      day: 5,
      requiredRank: "Incident Responder",
      nextRank: "Security Team Lead",
      title: "Ransomware Containment & Eradication",
      subtitle: "EDR alarmıyla başlayan fidye yazılımı saldırısını izole et, C2 trafiğini kes ve temizle.",
      xpReward: 100,
      managerName: "Marcus Chen",
      managerRole: "Head of Incident Response",
      managerMessage:
        "Urgent, {NAME}! EDR detected ransomware behavior on HR-PC-09. Initiate containment immediately and check for C2 communication.",
      managerMessageTr:
        "Acil {NAME}! EDR, HR-PC-09 üzerinde fidye yazılımı davranışı tespit etti. Derhal sınırlandırma başlat ve C2 iletişimini kontrol et.",
      comprehensionQ: {
        question: "Marcus'un acil talimatındaki iki ana görev nedir?",
        options: [
          "HR-PC-09'u hemen izole etmek (containment) ve C2 iletişimini kontrol etmek",
          "Bilgisayarı kapatıp eve gitmek",
          "Fidye ödemek",
          "Yeni RAM takmak"
        ],
        correctIdx: 0
      },
      vocab: [
        { en: "urgent", tr: "acil", note: "Anında müdahale gerektiren kritik durum" },
        { en: "containment", tr: "sınırlandırma / izolasyon", note: "Saldırının yayılmasını durdurma aşaması" },
        { en: "eradication", tr: "tehdidi temizleme", note: "Zararlı ve kalıcılık izlerini tamamen silme" },
        { en: "shadow copy", tr: "gölge kopya (Windows yedeği)", note: "Fidye yazılımları kurtarmayı engellemek için siler" },
        { en: "persistence", tr: "kalıcılık", note: "Sistem yeniden başlasa bile zararlının çalışmaya devam etmesi" }
      ],
      logsTitle: "EDR Process Tree & DNS Telemetry (HR-PC-09)",
      logs: [
        "16:01:02 | PROC_CREATE | Parent=WINWORD.EXE -> Child=powershell.exe -enc JABj...",
        "16:01:05 | DNS_QUERY   | Host=HR-PC-09 -> Domain=update-cdn-991.xyz (Resolved: 194.87.22.9) [C2_MATCH]",
        "16:01:12 | PROC_CREATE | vssadmin.exe delete shadows /all /quiet",
        "16:01:18 | FILE_MOD    | 412 files renamed to *.locked in C:\\Users\\hr\\Documents"
      ],
      logQuestions: [
        {
          q: "Saldırganın 'vssadmin.exe delete shadows /all /quiet' komutunu çalıştırmaktaki amacı nedir?",
          options: [
            "Disk temizliği yapıp bilgisayarı hızlandırmak",
            "Windows gölge kopyalarını (yedekleri) silerek dosyaların fidye ödemeden kurtarılmasını engellemek",
            "Antivirüsü güncellemek",
            "Ağ hızını ölçmek"
          ],
          correctIdx: 1,
          hint: "Shadow copies (gölge kopyalar) yerel sistem yedekleridir."
        },
        {
          q: "C2 alan adı olan 'update-cdn-991.xyz' iletişimini kurum genelinde kesmek için en iyi DNS savunması hangisidir?",
          options: ["DNS Sinkhole", "Port Forwarding", "DHCP Scope", "Load Balancing"],
          correctIdx: 0,
          hint: "C2 DNS sorgularını sahte bir iç IP'ye yönlendiren yöntem."
        }
      ],
      replyPrompt: "Marcus'a HR-PC-09'u izole ettiğini, C2 domaini (update-cdn-991.xyz) tespit ettiğini ve DNS sinkhole uyguladığını yaz.",
      replyKeywords: ["containment", "isolated", "c2"],
      replyTemplate: "Hi Marcus, containment is active. HR-PC-09 has been isolated via EDR and we detected C2 traffic to update-cdn-991.xyz, which is now sinkholed.",
      reportPrompt: "Kısa bir İngilizce Olay Müdahale (IR) raporu yaz (ransomware, containment, eradication, shadow copy).",
      reportKeywords: ["ransomware", "containment", "eradication"],
      modelReport:
        "Incident Response Report: Ransomware execution via malicious Word macro and encoded PowerShell was confirmed on HR-PC-09, including shadow copy deletion and C2 beaconing. Containment was achieved via host isolation and DNS sinkholing; eradication and recovery from offline backups are underway."
    },
    {
      id: "day-6",
      day: 6,
      requiredRank: "Security Team Lead",
      nextRank: "Security Manager",
      title: "Telecom DDoS & Firewall Tuning",
      subtitle: "Telekom ağ geçidindeki SYN Flood saldırısını ve uyarı yorgunluğunu yönet.",
      xpReward: 110,
      managerName: "Marcus Chen",
      managerRole: "Director of Cyber Defense",
      managerMessage:
        "Hi {NAME}, our perimeter NGFW is seeing a massive traffic spike and analysts report alert fatigue. Please analyze the packet telemetry and propose a mitigation plan.",
      managerMessageTr:
        "Selam {NAME}, sınır güvenlik duvarımızda devasa bir trafik artışı var ve analistler uyarı yorgunluğu bildiriyor. Paket telemetrisini analiz edip bir azaltma planı önerir misin?",
      comprehensionQ: {
        question: "Bu senaryodaki iki eşzamanlı problem nedir?",
        options: [
          "Sınır güvenlik duvarında yoğun trafik artışı ve analistlerde uyarı yorgunluğu",
          "Yazıcı arızası ve yavaş Wi-Fi",
          "Eksik monitör ve klavye",
          "Eski web tasarımı"
        ],
        correctIdx: 0
      },
      vocab: [
        { en: "perimeter", tr: "ağ sınırı / çevre", note: "Kurum ağı ile dış internet arasındaki sınır" },
        { en: "traffic spike", tr: "ani trafik sıçraması", note: "Normalin çok üzerine çıkan ağ yoğunluğu" },
        { en: "alert fatigue", tr: "uyarı yorgunluğu", note: "Çok fazla alarm yüzünden analistlerin gerçek tehdidi kaçırma riski" },
        { en: "rate limiting", tr: "hız sınırlama", note: "Belirli sürede kabul edilen maksimum istek sayısını kısıtlama" },
        { en: "syn flood", tr: "SYN taşkını saldırısı", note: "Yarım bırakılan TCP bağlantılarıyla sunucuyu tıkama" }
      ],
      logsTitle: "Perimeter NGFW — NetFlow & DDoS Telemetry",
      logs: [
        "19:10:01 | NGFW-EDGE | TCP SYN Rate=145,000 pps | SYN-ACK=142,000 | ACK=310 (Half-Open Ratio: 99.7%)",
        "19:10:05 | NGFW-EDGE | Target=212.156.x.10:443 | Unique Source IPs=18,400 (Botnet Pattern)",
        "19:10:12 | SIEM-QUEUE | 9,850 duplicate low-priority port-scan alerts generated in 10 minutes"
      ],
      logQuestions: [
        {
          q: "145.000 SYN paketine karşılık yalnızca 310 ACK gelmesi hangi saldırı türünü kesin olarak gösterir?",
          options: ["SQL Injection", "SYN Flood (DDoS)", "Phishing", "XSS"],
          correctIdx: 1,
          hint: "TCP 3-Way Handshake kasıtlı olarak yarım bırakılıyor."
        },
        {
          q: "SIEM kuyruğundaki 9.850 tekrarlayan düşük öncelikli alarmı azaltmak için ne yapılmalıdır?",
          options: [
            "SIEM'i tamamen kapatmak",
            "Kural iyileştirme (Rule Tuning) ve alarm bastırma (Suppression) uygulamak",
            "Daha fazla alarm eklemek",
            "Log toplamayı durdurmak"
          ],
          correctIdx: 1,
          hint: "Alert Fatigue'i azaltmak için gürültülü kurallar optimize edilir."
        }
      ],
      replyPrompt: "Marcus'a SYN Flood DDoS tespit ettiğini, SYN Cookies/Rate Limiting önerdiğini ve alert fatigue için kural ayarı yapacağını yaz.",
      replyKeywords: ["syn flood", "rate limiting", "alert fatigue"],
      replyTemplate: "Hi Marcus, telemetry confirms a volumetric SYN flood DDoS attack. I recommend enabling SYN cookies and rate limiting on the perimeter NGFW, plus tuning SIEM rules to reduce alert fatigue.",
      reportPrompt: "Kısa bir İngilizce Ağ Güvenliği & SOC Optimizasyon raporu yaz (DDoS, mitigation, perimeter, alert fatigue).",
      reportKeywords: ["ddos", "mitigation", "alert fatigue"],
      modelReport:
        "Perimeter Defense Report: A botnet-driven SYN flood DDoS attack (145k pps) targeted our public HTTPS endpoint. Mitigation was achieved through upstream scrubbing, SYN cookies, and rate limiting. Additionally, noisy SIEM port-scan rules were suppressed to eliminate analyst alert fatigue."
    },
    {
      id: "day-7",
      day: 7,
      requiredRank: "Security Manager",
      nextRank: "CISO",
      title: "Zero-Day Crisis & Patch Management",
      subtitle: "CVSS 9.8 kritik sıfırıncı gün açığı için sanal yamalama ve acil yama planı oluştur.",
      xpReward: 120,
      managerName: "Dr. Selin Demir",
      managerRole: "VP of Information Security",
      managerMessage:
        "{NAME}, a critical CVSS 9.8 zero-day advisory just dropped for our VPN gateway. Assess our exposure and coordinate immediate remediation.",
      managerMessageTr:
        "{NAME}, VPN ağ geçidimiz için kritik CVSS 9.8 sıfırıncı gün bülteni yayınlandı. Maruziyetimizi değerlendir ve acil giderimi koordine et.",
      comprehensionQ: {
        question: "Dr. Selin Demir senden hangi iki işi yapmanı bekliyor?",
        options: [
          "Yeni VPN satın almanı",
          "Kurumun etkilenme durumunu (exposure) değerlendirmeni ve acil giderimi koordine etmeni",
          "Çalışanların izinlerini planlamanı",
          "Sadece haftaya beklemeni"
        ],
        correctIdx: 1
      },
      vocab: [
        { en: "advisory", tr: "güvenlik bülteni / uyarısı", note: "Üretici veya USOM tarafından yayınlanan zafiyet bildirimi" },
        { en: "exposure", tr: "maruziyet / açıkta olma durumu", note: "Kurum varlıklarının zafiyetten etkilenme derecesi" },
        { en: "affected assets", tr: "etkilenen varlıklar", note: "Zafiyetli sürümü çalıştıran sunucu/cihazlar" },
        { en: "remediation", tr: "kalıcı giderme / iyileştirme", note: "Yama veya yapılandırma ile açığı kalıcı kapatma" },
        { en: "workaround", tr: "geçici çözüm", note: "Kalıcı yama çıkana kadar uygulanan geçici önlem" }
      ],
      logsTitle: "Vulnerability Management & CMDB Asset Scan",
      logs: [
        "CVE-2026-9910 | CVSS: 9.8 (Critical) | Unauthenticated RCE in EdgeVPN <= 7.2.4 | Exploited in the Wild: YES",
        "CMDB Match: VPN-GW-IST-01 (v7.2.2 - Internet Facing) | VPN-GW-ANK-02 (v7.2.2 - Internet Facing)",
        "Vendor Status: Official hotfix ETA 48 hours. Recommended workaround: Disable external web-admin portal & apply IPS signature."
      ],
      logQuestions: [
        {
          q: "CMDB eşleşmesine göre kurumda kaç adet internete açık zafiyetli VPN cihazı var?",
          options: ["0", "1", "2 (VPN-GW-IST-01 ve VPN-GW-ANK-02)", "5"],
          correctIdx: 2,
          hint: "CMDB Match satırındaki sürümlere (v7.2.2 <= 7.2.4) bak."
        },
        {
          q: "Resmi yama 48 saat sonra çıkacağı için şu an hemen ne yapılmalıdır?",
          options: [
            "48 saat hiçbir şey yapmadan beklemek",
            "Harici web-admin portalını kapatmak ve IPS/WAF sanal yamalaması (workaround) uygulamak",
            "Cihazları satmak",
            "Şifreleri e-posta ile paylaşmak"
          ],
          correctIdx: 1,
          hint: "Vendor Status satırındaki geçici çözüm (workaround) önerisine bak."
        }
      ],
      replyPrompt: "Dr. Selin'e 2 VPN cihazının etkilendiğini, geçici çözüm/sanal yamalama uygulandığını ve 48 saat içinde yama yapılacağını yaz.",
      replyKeywords: ["affected", "workaround", "patch"],
      replyTemplate: "Hi Dr. Selin, we identified 2 affected VPN gateways (v7.2.2). We applied the vendor workaround and virtual patching immediately, and scheduled the official patch within 48 hours.",
      reportPrompt: "Kısa bir İngilizce Zafiyet Yönetim Raporu yaz (CVE, RCE, virtual patching, remediation).",
      reportKeywords: ["rce", "virtual patching", "remediation"],
      modelReport:
        "Vulnerability Advisory Report: Two internet-facing VPN gateways are exposed to CVE-2026-9910 (CVSS 9.8 unauthenticated RCE). Immediate virtual patching and external admin portal restriction were deployed as compensating controls; permanent remediation via vendor hotfix is scheduled within 48 hours."
    },
    {
      id: "day-8",
      day: 8,
      requiredRank: "CISO",
      nextRank: "CISO (Master)",
      title: "Boardroom Briefing — KVKK, USOM & Zero Trust",
      subtitle: "Yönetim kuruluna veri ihlali özeti, yasal bildirim (KVKK/USOM) ve Sıfır Güven yol haritası sun.",
      xpReward: 150,
      managerName: "Board of Directors",
      managerRole: "Executive Committee",
      managerMessage:
        "Welcome, {NAME}. As our new CISO, please brief the Board on the recent incident's blast radius, regulatory notification obligations, and our Zero Trust roadmap.",
      managerMessageTr:
        "Hoş geldin {NAME}. Yeni CISO'muz olarak lütfen Yönetim Kuruluna son olayın etki alanını, yasal bildirim yükümlülüklerimizi ve Sıfır Güven yol haritamızı özetle.",
      comprehensionQ: {
        question: "Yönetim Kurulu senden hangi 3 başlığı sunmanı istiyor?",
        options: [
          "Etki alanı (blast radius), yasal bildirim yükümlülükleri ve Sıfır Güven yol haritası",
          "Ofis kirası, yemek menüsü ve tatil günleri",
          "Sadece antivirüs markası",
          "Yeni logo tasarımı"
        ],
        correctIdx: 0
      },
      vocab: [
        { en: "executive summary", tr: "yönetici özeti", note: "Teknik olmayan üst yönetime sunulan net özet" },
        { en: "blast radius", tr: "etki alanı / hasar çapı", note: "Bir ihlalin etkilediği toplam sistem ve kullanıcı kapsamı" },
        { en: "regulatory notification", tr: "yasal bildirim", note: "KVKK/GDPR/USOM gibi kurumlara süresi içinde yapılan bildirim" },
        { en: "compliance", tr: "mevzuat uyumluluğu", note: "Yasa ve standartlara (ISO 27001, KVKK) tam uyum" },
        { en: "zero trust", tr: "sıfır güven mimarisi", note: "Hiçbir kullanıcıya varsayılan güvenmeyen sürekli doğrulama modeli" }
      ],
      logsTitle: "Executive Incident & Compliance Summary",
      logs: [
        "Incident Scope: 1 legacy billing server compromised | Dwell Time: 36 hours | Contained: YES",
        "Blast Radius: 1,240 customer email & phone records exposed (No passwords or credit cards affected)",
        "Legal Compliance: KVKK requires breach notification within 72 hours; USOM/SOME technical report prepared."
      ],
      logQuestions: [
        {
          q: "KVKK mevzuatına göre veri ihlali bildirimi en geç kaç saat içinde yapılmalıdır?",
          options: ["30 gün", "72 saat", "1 yıl", "Gerek yoktur"],
          correctIdx: 1,
          hint: "Legal Compliance satırına bak."
        },
        {
          q: "Bu olayda kredi kartı veya parolalar etkilenmiş midir?",
          options: [
            "Evet, hepsi çalınmış",
            "Hayır; yalnızca 1.240 e-posta ve telefon kaydı etkilenmiş, parola ve kart bilgisi etkilenmemiş",
            "Tüm veri merkezi silinmiş",
            "Bilinmiyor"
          ],
          correctIdx: 1,
          hint: "Blast Radius satırındaki parantez içine dikkat et."
        }
      ],
      replyPrompt: "Yönetim Kuruluna olayın kontrol altına alındığını, 72 saat içinde KVKK/USOM bildirimi yapılacağını ve Zero Trust'a geçileceğini yaz.",
      replyKeywords: ["contained", "72 hours", "zero trust"],
      replyTemplate: "Dear Board, the incident is fully contained with a limited blast radius. Regulatory notification will be submitted within 72 hours, and we are accelerating our Zero Trust roadmap.",
      reportPrompt: "Yönetim Kurulu için kısa bir İngilizce Executive Summary yaz (blast radius, compliance, zero trust).",
      reportKeywords: ["blast radius", "compliance", "zero trust"],
      modelReport:
        "Executive Summary: The recent security incident was contained within 36 hours with a limited blast radius of 1,240 contact records and zero financial data impact. Full regulatory compliance is ensured through timely 72-hour KVKK and USOM notifications, while our strategic roadmap prioritizes Zero Trust segmentation and MFA enforcement."
    }
  ]
};
