window.SIBERLINGO_STAGE_DATA = {
  // Hand-crafted rich linguistic & professional context for key cybersecurity terms
  // Used across Stages 1..7 (IPA, EN/TR examples, Cloze, Incident Report Prompt)
  items: {
    "data breach": {
      ipa: "/ˈdeɪtə briːtʃ/",
      enEx: "The company experienced a major data breach last month.",
      trEx: "Şirket geçen ay büyük bir veri ihlali yaşadı.",
      cloze: "The organization reported a data ______ yesterday.",
      reportPrompt: "A company has discovered that customer information was exposed from a misconfigured database. Write a short English incident report (2-3 sentences)."
    },
    "xss": {
      ipa: "/ˌɛks ɛs ˈɛs/",
      enEx: "The attacker exploited an XSS vulnerability in the comment box to steal session cookies.",
      trEx: "Saldırgan oturum çerezlerini çalmak için yorum kutusundaki bir XSS zafiyetini istismar etti.",
      cloze: "Input sanitization prevents ______ attacks in web applications.",
      reportPrompt: "During a web pentest, you found that malicious JavaScript executes inside the user profile page. Write a short English finding summary."
    },
    "sql injection": {
      ipa: "/ˌɛs kjuː ˈɛl ɪnˈdʒɛkʃən/",
      enEx: "Parameterized queries are the best defense against SQL injection.",
      trEx: "Parametreli sorgular SQL enjeksiyonuna karşı en iyi savunmadır.",
      cloze: "The login form was vulnerable to ______ because user input was not validated.",
      reportPrompt: "Your scan revealed that the login endpoint allows unauthorized database queries via crafted input. Write a short English incident/pentest note."
    },
    "idor": {
      ipa: "/ˈaɪ dɔːr/",
      enEx: "Changing the invoice ID in the URL exposed another customer's record due to an IDOR flaw.",
      trEx: "URL'deki fatura kimliğini değiştirmek bir IDOR açığı nedeniyle başka bir müşterinin kaydını ifşa etti.",
      cloze: "We discovered an ______ vulnerability allowing users to view other accounts' invoices.",
      reportPrompt: "A user accessed another customer's private medical report by changing the numeric ID in the URL. Write a short English security report."
    },
    "phishing": {
      ipa: "/ˈfɪʃɪŋ/",
      enEx: "An employee clicked a link in a phishing email disguised as an IT password reset.",
      trEx: "Bir çalışan BT şifre sıfırlama kılığındaki bir oltalama e-postasındaki bağlantıya tıkladı.",
      cloze: "The SOC team blocked a targeted ______ campaign aimed at the finance department.",
      reportPrompt: "Multiple employees received a fake payroll email requesting their Active Directory credentials. Write a short English SOC incident report."
    },
    "ransomware": {
      ipa: "/ˈrænsəmwɛər/",
      enEx: "The ransomware encrypted all shared drives before the EDR isolated the host.",
      trEx: "EDR cihazı izole etmeden önce fidye yazılımı tüm paylaşılan diskleri şifreledi.",
      cloze: "Offline backups are essential to recover quickly from a ______ attack.",
      reportPrompt: "A workstation started encrypting files on the network share and dropped a ransom note. Write a short English incident report."
    },
    "containment": {
      ipa: "/kənˈteɪnmənt/",
      enEx: "Immediate containment stopped the malware from spreading to other subnets.",
      trEx: "Acil sınırlandırma, zararlı yazılımın diğer alt ağlara yayılmasını durdurdu.",
      cloze: "Isolating the infected laptop from the network is the first step of ______.",
      reportPrompt: "An infected host was detected communicating with a C2 server and you isolated it via EDR. Write a short English containment update."
    },
    "eradication": {
      ipa: "/ɪˌrædɪˈkeɪʃən/",
      enEx: "During eradication, analysts removed the persistence scripts and reset compromised accounts.",
      trEx: "Temizleme aşamasında analistler kalıcılık betiklerini kaldırdı ve ele geçirilen hesapları sıfırladı.",
      cloze: "After isolating the host, the team began ______ to delete all malware artifacts.",
      reportPrompt: "After isolating the compromised server, your team removed the web shell and rogue admin account. Write a short English eradication summary."
    },
    "triage": {
      ipa: "/ˈtriːɑːʒ/",
      enEx: "Tier 1 analysts perform alert triage to prioritize critical threats first.",
      trEx: "Seviye 1 analistleri kritik tehditleri önceliklendirmek için alarm triyajı yapar.",
      cloze: "Proper alert ______ helps the SOC focus on real intrusions rather than noise.",
      reportPrompt: "You received 30 SIEM alerts at shift start, including one critical Domain Controller alert. Write a short English triage summary."
    },
    "remediation": {
      ipa: "/rɪˌmiːdiˈeɪʃən/",
      enEx: "The vendor released a security patch to support rapid remediation.",
      trEx: "Üretici hızlı zafiyet giderme için bir güvenlik yaması yayınladı.",
      cloze: "Applying the latest firmware update is the recommended ______ step.",
      reportPrompt: "A critical vulnerability was confirmed on the public web server and a patch is available. Write a short English remediation recommendation."
    },
    "mitigation": {
      ipa: "/ˌmɪtɪˈɡeɪʃən/",
      enEx: "Enabling rate limiting served as an effective mitigation against brute-force logins.",
      trEx: "Hız sınırlamayı etkinleştirmek kaba kuvvet girişlerine karşı etkili bir risk azaltma oldu.",
      cloze: "Until the permanent patch is ready, a WAF rule provides temporary ______.",
      reportPrompt: "A zero-day flaw cannot be patched until next week, so you deployed a WAF rule to block exploit attempts. Write a short English mitigation report."
    },
    "firewall": {
      ipa: "/ˈfaɪərwɔːl/",
      enEx: "The firewall blocked unauthorized outbound traffic to the suspicious IP address.",
      trEx: "Güvenlik duvarı şüpheli IP adresine giden yetkisiz çıkış trafiğini engelledi.",
      cloze: "We updated the ______ policy to deny inbound connections on port 3389.",
      reportPrompt: "Suspicious outbound traffic to a known malicious IP was detected and blocked at the perimeter. Write a short English network incident note."
    },
    "vulnerability": {
      ipa: "/ˌvʌlnərəˈbɪləti/",
      enEx: "A critical vulnerability was identified in the VPN appliance during the audit.",
      trEx: "Denetim sırasında VPN cihazında kritik bir güvenlik zafiyeti tespit edildi.",
      cloze: "Regular scanning helps teams discover each ______ before attackers do.",
      reportPrompt: "Nessus detected an outdated OpenSSL version on an internet-facing server. Write a short English vulnerability report."
    },
    "exploit": {
      ipa: "/ˈɛksplɔɪt/",
      enEx: "Threat actors published a working exploit within 24 hours of the CVE disclosure.",
      trEx: "Tehdit aktörleri CVE açıklamasından sonraki 24 saat içinde çalışan bir istismar kodu yayınladı.",
      cloze: "The IPS signature blocked the incoming ______ attempt targeting the web server.",
      reportPrompt: "Your IDS detected an active attempt to take advantage of a known Apache flaw. Write a short English SOC alert summary."
    },
    "backdoor": {
      ipa: "/ˈbækdɔːr/",
      enEx: "Forensic analysis uncovered a hidden backdoor installed inside the web server.",
      trEx: "Adli analiz web sunucusunun içine yerleştirilmiş gizli bir arka kapı ortaya çıkardı.",
      cloze: "The intruder left a ______ to maintain secret access even after passwords changed.",
      reportPrompt: "After a server compromise, you discovered a hidden SSH key added to root's authorized_keys. Write a short English incident note."
    },
    "privilege escalation": {
      ipa: "/ˈprɪvəlɪdʒ ˌɛskəˈleɪʃən/",
      enEx: "The attacker achieved privilege escalation by abusing a misconfigured Windows service.",
      trEx: "Saldırgan hatalı yapılandırılmış bir Windows servisini kötüye kullanarak yetki yükseltme sağladı.",
      cloze: "Moving from a standard user account to SYSTEM is called ______.",
      reportPrompt: "A low-privileged user account suddenly executed commands as Administrator on a server. Write a short English SOC escalation note."
    },
    "lateral movement": {
      ipa: "/ˈlætərəl ˈmuːvmənt/",
      enEx: "Network microsegmentation limits lateral movement inside the data center.",
      trEx: "Ağ mikro segmentasyonu veri merkezi içindeki yanal hareketi sınırlar.",
      cloze: "The intruder used stolen SMB credentials for ______ across five servers.",
      reportPrompt: "After compromising one endpoint, the attacker used WinRM and SMB to connect to three internal servers. Write a short English incident report."
    },
    "alert fatigue": {
      ipa: "/əˈlɜːrt fəˈtiːɡ/",
      enEx: "Too many false positives caused alert fatigue among the night-shift SOC analysts.",
      trEx: "Çok fazla yanlış alarm gece vardiyasındaki SOC analistlerinde uyarı yorgunluğuna yol açtı.",
      cloze: "Tuning noisy SIEM rules is the best way to reduce ______.",
      reportPrompt: "Your SOC team receives 1,200 daily low-value alerts and missed a real intrusion. Write a short English improvement recommendation."
    },
    "dwell time": {
      ipa: "/dwɛl taɪm/",
      enEx: "Continuous threat hunting reduced the organization's average dwell time to two days.",
      trEx: "Sürekli tehdit avcılığı kurumun ortalama sistemde kalış süresini iki güne indirdi.",
      cloze: "The attacker remained undetected for 30 days, resulting in a high ______.",
      reportPrompt: "Investigation showed the attacker first logged in 14 days before the SIEM generated an alert. Write a short English executive note."
    },
    "zero trust": {
      ipa: "/ˈzɪəroʊ trʌst/",
      enEx: "Under a Zero Trust architecture, every access request is continuously verified.",
      trEx: "Sıfır Güven mimarisinde her erişim isteği sürekli olarak doğrulanır.",
      cloze: "Never trust, always verify is the core principle of ______.",
      reportPrompt: "Management asked why internal office users still need MFA for critical apps. Write a short English security justification."
    },
    "encryption": {
      ipa: "/ɪnˈkrɪpʃən/",
      enEx: "Strong encryption protects sensitive customer records both at rest and in transit.",
      trEx: "Güçlü şifreleme hassas müşteri kayıtlarını hem depolamada hem iletimde korur.",
      cloze: "Without proper ______, intercepted network packets can be read in cleartext.",
      reportPrompt: "An audit found that backup tapes were stored without protection. Write a short English recommendation."
    },
    "authentication": {
      ipa: "/ɔːˌθɛntɪˈkeɪʃən/",
      enEx: "Multi-factor authentication prevented the attacker from using the stolen password.",
      trEx: "Çok faktörlü kimlik doğrulama saldırganın çalınan parolayı kullanmasını engelledi.",
      cloze: "Verifying a user's identity before granting access is known as ______.",
      reportPrompt: "An attacker tried to log in with valid credentials from another country but was stopped by MFA. Write a short English incident note."
    },
    "authorization": {
      ipa: "/ˌɔːθəraɪˈzeɪʃən/",
      enEx: "Broken authorization allowed a regular employee to access admin settings.",
      trEx: "Bozuk yetkilendirme sıradan bir çalışanın yönetici ayarlarına erişmesine izin verdi.",
      cloze: "After confirming who the user is, the system checks ______ to verify permissions.",
      reportPrompt: "A logged-in standard user was able to delete other users' accounts via an admin API endpoint. Write a short English bug report."
    },
    "ddos": {
      ipa: "/ˈdiː dɒs/",
      enEx: "The telecom scrubbing center absorbed the volumetric DDoS attack within minutes.",
      trEx: "Telekom temizleme merkezi hacimsel DDoS saldırısını dakikalar içinde absorbe etti.",
      cloze: "Thousands of botnet devices flooded the portal during the ______ incident.",
      reportPrompt: "The company website became unreachable due to 80 Gbps of malicious traffic from thousands of IPs. Write a short English incident report."
    },
    "siem": {
      ipa: "/siːm/",
      enEx: "All firewall and Active Directory logs are forwarded to the central SIEM.",
      trEx: "Tüm güvenlik duvarı ve Active Directory logları merkezi SIEM'e iletilir.",
      cloze: "The analyst wrote a new correlation rule in the ______ to detect brute-force logins.",
      reportPrompt: "You detected 50 failed logins followed by 1 successful login from an unusual IP in your log console. Write a short English SOC note."
    },
    "kerberoasting": {
      ipa: "/ˌkɜːrbəˈroʊstɪŋ/",
      enEx: "SOC detected Kerberoasting after a user requested dozens of RC4 service tickets.",
      trEx: "Bir kullanıcı onlarca RC4 servis bileti talep edince SOC Kerberoasting tespit etti.",
      cloze: "Using strong 25-character passwords for service accounts mitigates ______.",
      reportPrompt: "Windows Event ID 4769 showed abnormal RC4 TGS ticket requests from a single workstation. Write a short English SOC alert summary."
    }
  }
};
