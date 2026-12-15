import { useEffect, useRef, useState, useCallback } from "react";
import { Routes, Route, Link, useNavigate, useLocation, useParams } from "react-router-dom";
import { ArrowRight, BookOpen, Download, Globe, Heart, Instagram, Lightbulb, Linkedin, Mail, MessageCircleHeart, Users, Calendar, Tag, ChevronRight, X, Menu, ArrowLeft } from "lucide-react";
import NvcKartlari from "./NvcKartlari.jsx";

const BUBBLES = [
  { id: 0, label: "Ekip ici diyalog",             r: 70, color: "#f5e6e0" },
  { id: 1, label: "Topluluk kurma",                r: 60, color: "#fef3c7" },
  { id: 2, label: "Programlar",                    r: 52, color: "#d4ede4" },
  { id: 3, label: "Siddetsiz Iletisim Egitimi",    r: 76, color: "#fef3c7" },
  { id: 4, label: "Iliski & Iletisim Atolyeleri",  r: 48, color: "#f5e6e0" },
  { id: 5, label: "Iyi Olus Kamplari",             r: 80, color: "#e8e4f0" },
  { id: 6, label: "Topluluk Sozlesmesi",           r: 68, color: "#e8e4d0" },
  { id: 7, label: "Inziva Programlari",            r: 54, color: "#d4ede4" },
];

const BUBBLE_LABELS = [
  "Ekip içi diyalog",
  "Topluluk kurma",
  "Programlar",
  "Şiddetsiz İletişim Eğitimi",
  "İlişki & İletişim Atölyeleri",
  "İyi Oluş Kampları",
  "Topluluk Sözleşmesi",
  "İnziva Programları",
];

function FloatingBubbles() {
  const containerRef = useRef(null);
  const elRefs = useRef([]);
  const rafRef = useRef(null);
  const physRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const W = container.clientWidth;
    const H = container.clientHeight;

    // Place bubbles in a rough circle to avoid initial heavy overlap
    const state = BUBBLES.map((b, i) => {
      const angle = (i / BUBBLES.length) * Math.PI * 2;
      const cx = W / 2 + (W * 0.28) * Math.cos(angle);
      const cy = H / 2 + (H * 0.28) * Math.sin(angle);
      return {
        ...b,
        x: Math.max(b.r, Math.min(W - b.r, cx)),
        y: Math.max(b.r, Math.min(H - b.r, cy)),
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
      };
    });
    physRef.current = state;

    // Set initial DOM positions
    state.forEach((b, i) => {
      const el = elRefs.current[i];
      if (el) { el.style.left = `${b.x - b.r}px`; el.style.top = `${b.y - b.r}px`; }
    });

    let t = 0;
    const tick = () => {
      t += 0.012;
      const bs = physRef.current;

      // Gentle floating force + damping
      for (const b of bs) {
        b.vx += Math.sin(t * 0.6 + b.phase) * 0.006;
        b.vy += Math.cos(t * 0.45 + b.phase + 1) * 0.006;
        b.vx *= 0.975;
        b.vy *= 0.975;
        const spd = Math.hypot(b.vx, b.vy);
        if (spd > 0.9) { b.vx = (b.vx / spd) * 0.9; b.vy = (b.vy / spd) * 0.9; }
        b.x += b.vx;
        b.y += b.vy;
        if (b.x - b.r < 0)   { b.x = b.r;     b.vx =  Math.abs(b.vx) * 0.5; }
        if (b.x + b.r > W)   { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.5; }
        if (b.y - b.r < 0)   { b.y = b.r;     b.vy =  Math.abs(b.vy) * 0.5; }
        if (b.y + b.r > H)   { b.y = H - b.r; b.vy = -Math.abs(b.vy) * 0.5; }
      }

      // Circle-circle collision — push apart, no overlap
      for (let i = 0; i < bs.length; i++) {
        for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i], b = bs[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minD = a.r + b.r + 3;
          if (dist < minD && dist > 0.01) {
            const nx = dx / dist, ny = dy / dist;
            const push = (minD - dist) * 0.5;
            a.x -= nx * push; a.y -= ny * push;
            b.x += nx * push; b.y += ny * push;
            const dot = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (dot < 0) {
              const imp = dot * 0.35;
              a.vx += imp * nx; a.vy += imp * ny;
              b.vx -= imp * nx; b.vy -= imp * ny;
            }
          }
        }
      }

      // Update DOM directly — no React re-render
      bs.forEach((b, i) => {
        const el = elRefs.current[i];
        if (el) { el.style.left = `${b.x - b.r}px`; el.style.top = `${b.y - b.r}px`; }
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-[480px]">
      {BUBBLES.map((b, i) => (
        <div
          key={b.id}
          ref={el => { elRefs.current[i] = el; }}
          className="absolute flex items-center justify-center rounded-full text-center text-xs font-medium leading-snug text-[#1a2744] cursor-default select-none hover:scale-105 transition-transform duration-200"
          style={{ width: b.r * 2, height: b.r * 2, backgroundColor: b.color, left: 0, top: 0 }}
        >
          <span className="px-3">{BUBBLE_LABELS[b.id]}</span>
        </div>
      ))}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────
// BLOG YAZILARI
// Yeni yazı eklemek için bu diziye yeni bir obje ekle.
// ──────────────────────────────────────────────────────────────────
const BLOG_POSTS = [{
  "id": "ihtiyaclardan-anlasmaya-siddetsiz-iletisim",
  "title": "İhtiyaçlardan Anlaşmaya: Şiddetsiz İletişim'le Yaşamı Birlikte Tasarlamak",
  "date": "15 Aralık 2026",
  "author": "Zeynep Zümbül Yılmaz",
  "image": "/blog/siddetsiz-iletisim-kapak.png",
  "imageAlt": "Pastel zeminde saydam bir küre ve mavi kıvrımlardan oluşan soyut görsel",
  "excerpt": "İhtiyaç kartlarıyla birbirimizi duymak ve birlikte yaşamak için kendi topluluk anlaşmamızı oluşturmak üzerine.",
  "description": "İhtiyaç kartlarıyla birbirimizi duymak ve birlikte yaşamak için kendi topluluk anlaşmamızı oluşturmak üzerine.",
  "sections": [
    {
      "type": "p",
      "text": "Birlikte yaşamak, üretmek veya bir topluluğun parçası olmak… Bütün bunların içinde benim için en önemli konulardan biri, kendimizi güvende ve ait hissedebileceğimiz alanlar yaratabilmek. Şiddetsiz İletişim, bu alanları kurarken en çok başvurduğum araçlardan biri. Çünkü bana göre birlikte yaşamanın yolu, önce birbirimizi gerçekten duymaktan geçiyor."
    },
    {
      "type": "p",
      "text": "Bu yaklaşımı topluluk çalışmalarında kullanmayı çok seviyorum. Bir işe başlarken, bir inziva kampında, birlikte zaman geçireceğimiz bir buluşmada ya da en basitinden aynı evi paylaşmaya niyetlendiğim ev arkadaşımla… Her seferinde kendimize bir alan açıyoruz. İhtiyaç kartlarımızı serebileceğimiz bu alan bazen bir toplantı masası, bazen doğada çimenlerin üzeri, bazen de evin salonunda bir halı oluyor. Mekân değişiyor ama aradığımız şey aynı: Birbirimizin ihtiyaçlarını duyabileceğimiz ortak bir zemin oluşturmak."
    },
    {
      "type": "image",
      "src": "/blog/topluluk-anlasmasi.gif",
      "alt": "Bir buluşmada zemine daire şeklinde dizilmiş ihtiyaç kartları ve etraflarındaki katılımcılar"
    },
    {
      "type": "h2",
      "text": "Önce ihtiyaçlarımızı duyuyoruz"
    },
    {
      "type": "p",
      "text": "Çalışmaya ihtiyaç kartlarıyla başlıyoruz. Önümüze kartları yayıyor ve kendimize tek bir soru soruyoruz:"
    },
    {
      "type": "quote",
      "text": "Birlikte yaşayabilmemiz için benim olmazsa olmaz ihtiyaçlarım neler?"
    },
    {
      "type": "p",
      "text": "Herkes önce kendi ihtiyaçlarıyla bağlantı kuruyor. Kartlar arasından kendisi için anlamlı olan beş ihtiyacı seçiyor. Biraz üzerinde düşünüyor, bu ihtiyaçların kendisi için ne ifade ettiğini keşfediyor. Ardından bu beş ihtiyaç arasından en temel bulduğu üç tanesini belirliyor. Böylece herkesin elinde, birlikte yaşayabilmek için vazgeçilmez gördüğü üç ihtiyaç oluyor."
    },
    {
      "type": "p",
      "text": "Sonra paylaşım başlıyor. Herkes seçtiği üç ihtiyacı diğerleriyle paylaşıyor. Burada benim en sevdiğim kısım, aynı ihtiyacın herkes için ne kadar farklı anlamlar taşıyabildiğini görmek."
    },
    {
      "type": "p",
      "text": "Örneğin saygı birimiz için büyüklerin yanında sigara içmemek anlamına gelirken, bir başkası için konuşurken söz kesmemek olabilir. Barınma ihtiyacı birimiz için küçük, tek odalı bir evle karşılanabilirken, bir başkası için geniş, altı odalı bir villa anlamına gelebilir. Aynı kelimeleri kullanıyor olsak da her birimizin onlara yüklediği anlam ve bu ihtiyaçları karşılama biçimimiz farklı olabilir."
    },
    {
      "type": "p",
      "text": "İşte bu yüzden her ihtiyacın üzerinde tek tek duruyoruz. Herkesin o ihtiyaçla ne kastettiğini, günlük yaşamda nasıl karşılık bulduğunu konuşuyoruz. Birbirimizi dinliyor ve ortak bir anlayış geliştirmeye çalışıyoruz."
    },
    {
      "type": "h2",
      "text": "İhtiyaçlarımızdan ortak anlaşmamıza"
    },
    {
      "type": "p",
      "text": "Bu konuşmaların sonunda artık elimizde yalnızca bireysel ihtiyaçlarımız yok. Birbirimizi daha yakından tanıdığımız, farklılıklarımızı duyduğumuz ve ortaklaşabildiğimiz bir zemin var. Şimdi sıra bu ihtiyaçları kendi dilimizle ifade etmeye geliyor."
    },
    {
      "type": "quote",
      "text": "Birlikte yaşamımızda güveni, özgürlüğü, özeni, açıklığı veya seçtiğimiz diğer ihtiyaçları nasıl yaşatmak istiyoruz?"
    },
    {
      "type": "p",
      "text": "Bu sorunun yanıtlarını birlikte düşünerek kendi topluluk anlaşmamızı yazıyoruz. Böylece ortaya dışarıdan alınmış kurallar listesi yerine, hepimizin katkısıyla şekillenen ortak değerler ve anlaşmalar çıkıyor. Ben bu süreci, özlediğimiz hayatı birlikte tasarlamanın bir yolu olarak görüyorum."
    },
    {
      "type": "h2",
      "text": "Ortak ihtiyaçlardan ortak anlaşmalara"
    },
    {
      "type": "p",
      "text": "Hayat bizi birbirimizi yeterince duyamadığımız, konuştuğumuz hâlde dinleyemediğimiz ortamlara götürebiliyor. Oysa birlikte bir hayat kurmaya niyet ettiğimizde, birbirimizin ihtiyaçlarına yer açmak çok şeyi değiştirebilir. Bu çalışma benim için Şiddetsiz İletişim'in topluluklarda hayata geçen en sevdiğim modellerinden biri. Çünkü bir topluluğun anlaşması, birlikte nasıl davranacağımızın yanı sıra nasıl bir arada var olmak istediğimizi de anlatıyor."
    },
    {
      "type": "p",
      "text": "Üstelik bunu yapmak için büyük bir organizasyona veya özel bir mekâna ihtiyacımız yok. İhtiyaç kartları, biraz zaman, merak ve birbirimizi dinlemeye gönüllü bir topluluk yeterli olabilir. Belki yeni kurduğunuz bir ekipte, birlikte çalışmaya başladığınız bir projede, katılacağınız bir inziva kampında ya da evinizi paylaşmaya başladığınız ev arkadaşınızla deneyebilirsiniz."
    },
    {
      "type": "p",
      "text": "Benim dileğim, daha fazla topluluğun kendi anlaşmalarını kendi ihtiyaçlarından yola çıkarak oluşturması. Çünkü birlikte yaşamak, birbirimizin nasıl bir hayat istediğini merak edip o hayatı topluluk olarak kurmaya gönüllü olmak demek."
    }
  ],
  "categories": [
    "Şiddetsiz İletişim",
    "Topluluk"
  ],
  "resources": {
    "download": {
      "type": "download",
      "src": "/blog/temel-ihtiyaclar-listesi.pdf",
      "text": "Temel İhtiyaçlar Listesi’ni indir (PDF)"
    },
    "citation": "Marshall B. Rosenberg – Şiddetsiz İletişim: Bir Yaşam Dili."
  }
}, {
  "id": "bir-topluluk-nasil-olusur-muzikist",
  "title": "Bir Topluluk Nasıl Oluşur? Müzikist’ten Birlikte Üretme Hikâyesi",
  "category": "Topluluk",
  "date": "24 Kasım 2026",
  "author": "Zeynep Zümbül Yılmaz",
  "image": "/blog/muzikist-birlikte-uretme.jpg",
  "imageAlt": "Pastel renkli zeminde el ele tutuşarak çember oluşturan müzik notaları",
  "excerpt": "Ortak amaçlardan aidiyete, iş birliğinden kolektif üretime... Müzikist'in çocuk hakları albümüne topluluk perspektifinden bir bakış.",
  "description": "Ortak amaçlardan aidiyete, iş birliğinden kolektif üretime... Müzikist'in çocuk hakları albümüne topluluk perspektifinden bir bakış.",
  "subtitle": "Ortak amaçlardan aidiyete, iş birliğinden kolektif üretime... Müzikist'in çocuk hakları albümüne topluluk perspektifinden bir bakış.",
  "sections": [
    {
      "type": "p",
      "text": "Bir topluluğu bir arada tutan şey nedir? Ortak bir amaç mı, paylaşılan değerler mi, kurulan ilişkiler mi? Yoksa bütün bunların bir araya gelerek yarattığı aidiyet duygusu mu?"
    },
    {
      "type": "p",
      "text": "Topluluk oluşturma ve geliştirme üzerine çalışırken bu soruların farklı yanıtlarıyla karşılaşıyorum. Jono Bacon, The Art of Community kitabında toplulukları yalnızca ortak bir ilgi veya amaç etrafında bir araya gelen insan grupları olarak değil; ilişkilerin, ortak anlayışın, güvenin ve katılımın şekillendirdiği yapılar olarak ele alıyor."
    },
    {
      "type": "p",
      "text": "Kitabın özellikle Collaboration-Driven Ethos (İş Birliğini Merkeze Alan Anlayış) yaklaşımı, toplulukların nasıl birlikte hareket ettiğini anlamak açısından önemli bir çerçeve sunuyor."
    },
    {
      "type": "p",
      "text": "Bu yaklaşımı, o zamanlar Topluluk ve Projeler Koordinatörü olarak çalıştığım Müzikist'in, Haklarım Benim Varlığım albümünün hikâyesi üzerinden ele almak istiyorum. Çünkü bu albümün arkasında yalnızca müzikal bir üretim değil, farklı insanların ortak bir amaç etrafında buluştuğu, birbirlerinin katkılarıyla güçlenen ve birlikte anlam yaratan bir topluluk deneyimi var."
    },
    {
      "type": "h2",
      "text": "Ortak amaç, birlikte hareket etme biçimimiz"
    },
    {
      "type": "p",
      "text": "2024 yılında Müzikist Topluluğu olarak çocuk haklarını sanat yoluyla görünür kılmayı amaçlayan bir projeye başladık. Çocuk hakları rehberi ve çocuk haklarını şarkılarla anlatan bir albüm hazırlıyorduk."
    },
    {
      "type": "p",
      "text": "Projenin en önemli özelliklerinden biri, çocukların yalnızca bu çalışmanın hedef kitlesi olmamasıydı. Müzikist Çocuk Korosu çocukları, şarkı sözlerini Onur Kahvecioğlu ile birlikte yazdı. Böylece çocuklar kendi haklarını anlatan üretimin doğrudan bir parçası oldular."
    },
    {
      "type": "p",
      "text": "Topluluk çalışmalarında katılımı yalnızca bir etkinliğe veya çalışmaya dahil olmak olarak değerlendirmiyorum. Gerçek katılım, insanların fikirleriyle süreci etkileyebildiği, söz sahibi olabildiği ve ortaya çıkan üretimde kendilerinden bir şey bulabildiği alanlar yaratmakla mümkün."
    },
    {
      "type": "p",
      "text": "Bu açıdan çocukların şarkıların oluşumuna katkısı, projenin en değerli topluluk pratiklerinden biriydi."
    },
    {
      "type": "h2",
      "text": "Katkı sunmak için herkesin aynı şeyi vermesi gerekmez"
    },
    {
      "type": "p",
      "text": "Albüm kayıtları sırasında stüdyoda oluşan atmosfer, kitabın iş birliğini merkeze alan topluluk anlayışının güzel bir örneğiydi."
    },
    {
      "type": "p",
      "text": "Kimi evinden kahvaltılık getirdi, kimi kayıt organizasyonunu üstlendi, kimi çocuklarla ilgilendi, kimi sanatçıları ağırladı. İTÜ MİAM'da okuyan iki öğrenci de sınav dönemlerinde olmalarına rağmen kayıt ekibine önemli katkılar sundu."
    },
    {
      "type": "p",
      "text": "Burada önemli olan herkesin aynı sorumluluğu üstlenmesi değil, ortak amaca kendi imkânları ve becerileri doğrultusunda katkı sunabilmesiydi."
    },
    {
      "type": "p",
      "text": "Jono Bacon'ın kitabında topluluğun temel unsurlarından biri olarak ele aldığı aidiyet ve katkı ilişkisi tam da burada anlam kazanıyor. İnsanlar yalnızca bir yapının içinde bulundukları için değil, orada değer gördüklerini, katkılarının anlam taşıdığını ve kendilerine yer açıldığını hissettiklerinde toplulukla daha güçlü bir bağ kurabiliyor."
    },
    {
      "type": "quote",
      "text": "Bazen bir topluluğun en önemli yatırımı, insanların birbirine sunduğu zaman, emek ve güvendir."
    },
    {
      "type": "h2",
      "text": "Topluluk kültürü, zor zamanlarda da şekillenir"
    },
    {
      "type": "p",
      "text": "Elbette süreç her zaman planladığımız gibi ilerlemedi. Kayıtlar gecikti, mekân bulmakta zorlandık, planlarımız değişti. İTÜ MİAM'ın desteğiyle kayıtlarımızı gerçekleştirebildik. Albüm yayımlandıktan sonra lansmanımız iptal oldu, ilk konserimiz ise 23 Nisan 2025'te İstanbul'da yaşanan deprem nedeniyle yarıda kaldı."
    },
    {
      "type": "p",
      "text": "Topluluk çalışmalarında güven, sabır ve açık iletişim yalnızca güzel zamanların ihtiyaçları değil. Aslında belirsizlikler ve beklenmedik durumlar karşısında birlikte hareket edebilmenin temel koşulları."
    },
    {
      "type": "p",
      "text": "Bacon'ın Becoming Yourself bölümünde ele aldığı topluluk liderliği yaklaşımı, liderin yalnızca organizasyonu sağlayan kişi değil, insanların bir arada güvenle var olabilecekleri, birbirlerini destekleyebilecekleri ve ilişki kurabilecekleri bir ortamı besleyen kişi olduğunu vurguluyor."
    },
    {
      "type": "p",
      "text": "Birlikte üretmek, her şeyin sorunsuz ilerlemesi demek değil. Değişen koşullara rağmen ortak niyeti koruyabilmek ve birbirimize eşlik edebilmek de bu sürecin bir parçası."
    },
    {
      "type": "h2",
      "text": "Üretimimiz bizden daha büyük bir hikâyeye dönüştüğünde"
    },
    {
      "type": "p",
      "text": "26 Mart 2025'te yayımlanan Haklarım Benim Varlığım albümü, zamanla Müzikist'in ve kayıt ekibinin sınırlarını aşarak farklı derneklere, eğitim kurumlarına, psikologlara ve çocuklarla çalışan kişilere ulaştı."
    },
    {
      "type": "p",
      "text": "Bugün başka bir topluluğun paylaşımında şarkılarımızla karşılaşmak, eşimin pazar kahvaltısı hazırlarken bir melodiyi mırıldandığını duymak ya da bir arkadaşımın şarkılarımızdan birini söylediğine tanık olmak benim için büyük bir mutluluk."
    },
    {
      "type": "p",
      "text": "Çünkü ortak üretimin değeri bu ürünün başkaları tarafından sahiplenilmesi, yeni karşılaşmalara alan açması ve farklı hikâyelerin bir parçası hâline gelmesiyle büyüyor."
    },
    {
      "type": "h2",
      "text": "Birlikte üretmekten topluluk olmaya"
    },
    {
      "type": "p",
      "text": "Müzikist'in bu deneyimine topluluk perspektifinden baktığımda birkaç önemli unsurun bir araya geldiğini görüyorum: Ortak bir amaç, amaca ulaşmak için beslenen inanç, iş birliğini destekleyen bir kültür, farklı biçimlerde katkı sunabilen insanlar, söz sahibi olma alanları, güvene dayalı ilişkiler ve paylaşılan bir hafıza."
    },
    {
      "type": "p",
      "text": "Bunların hiçbiri tek başına bir topluluk yaratmaya yetmeyebilir. Ancak bir araya geldiklerinde insanların yalnızca aynı proje üzerinde çalışmasını değil, ortak bir hikâyenin parçası olmasını da mümkün kılarlar."
    },
    {
      "type": "p",
      "text": "Benim için Haklarım Benim Varlığım albümü tam olarak böyle bir hikâye."
    },
    {
      "type": "p",
      "text": "Bu nedenle topluluk oluşturma çalışmalarında, bir projeyi birlikte nasıl gerçekleştirdiğimize de odaklanmayı önemsiyorum. Çünkü ortak üretimin değerini, ortaya çıkan ürünün yanı sıra süreç boyunca kurduğumuz ilişkiler, birbirimize sunduğumuz katkılar, açtığımız alanlar ve birlikte geliştirdiğimiz aidiyet duygusu da şekillendiriyor."
    },
    {
      "type": "h2",
      "text": "İlham ve kaynaklar"
    },
    {
      "type": "h3",
      "text": "Bu yazıya ilham veren deneyim"
    },
    {
      "type": "p",
      "text": "Bu yazı, Müzikist çatısı altında hayata geçirdiğimiz Haklarım Benim Varlığım çocuk hakları albümünün üretim sürecine dair deneyim ve gözlemlerimden ilham aldı. Projenin hikâyesini ve birlikte üretme yolculuğumuzu daha yakından okumak için: https://www.muzikist.org/blog/muco-zeynep-zumbul"
    },
    {
      "type": "p",
      "text": "Müzikist'in çalışmalarını keşfetmek için: https://www.muzikist.org/"
    },
    {
      "type": "h3",
      "text": "Yararlanılan kaynak"
    },
    {
      "type": "p",
      "text": "Jono Bacon, The Art of Community: Building the New Age of Participation, 2nd Edition, O’Reilly Media."
    }
  ]
}, {
  id: "ethos-bir-toplulugun-karakteri-nasil-olusur",
  title: "Ethos: Bir Topluluğun Karakteri Nasıl Oluşur?",
  category: "Topluluk",
  date: "16 Kasım 2026",
  author: "Zeynep Zümbül Yılmaz",
  image: "/blog/ethos-topluluk.jpg",
  excerpt: "Bir topluluğu bir araya getiren şey ne? Peki insanları bir arada tutan ne? Ethos kavramıyla toplulukların karakterine bakıyoruz.",
  description: "Bir topluluğun karakteri nasıl oluşur? Ethos kavramı üzerinden topluluk kültürünü, ortak değerleri ve birlikte var olma biçimlerimizi keşfediyoruz.",
  sections: [
    { type: "p", text: "Bir topluluğu bir araya getiren şey ne? Ortak bir ilgi, bir amaç ya da birlikte üretme isteği… Peki insanları bir arada tutan ne?" },
    { type: "p", text: "Jono Bacon, The Art of Community kitabında toplulukları; ilişkiler, ortak değerler ve deneyimler aracılığıyla gelişen canlı yapılar olarak ele alıyor. Kitabı okurken beni düşündüren kavramlardan biri de ethos oldu." },
    { type: "h2", text: "Ethos: Birlikte var olma biçimimiz" },
    { type: "p", text: "Ethos; karakter, alışkanlık ve yaşam biçimiyle ilişkilendirilen bir kavram. Topluluklar açısından baktığımızda, ortak değerlerin, davranışların ve ilişki kurma biçimlerinin zaman içinde oluşturduğu kültürü anlatıyor." },
    { type: "p", text: "Bir topluluk düşünelim. Herkesin önemsediği bazı şeyler var: dayanışma, paylaşım, birlikte üretmek… Peki bunlar bir araya geldiğimizde nasıl ortaya çıkıyor? Birbirimizle nasıl konuşuyoruz, işleri nasıl paylaşıyoruz, bir karar alırken nasıl ilerliyoruz? İşte bütün bu alışkanlıklar, davranışlar ve ilişkiler topluluğun ethos'unu, yani topluluğun karakterini oluşturuyor." },
    { type: "h2", text: "Kültür, gündelik karşılaşmalarda oluşur" },
    { type: "p", text: "Bir toplantıda birbirimizi nasıl dinlediğimiz, farklı fikirlere ne kadar alan açtığımız, ortak sorumlulukları nasıl üstlendiğimiz ve görünmeyen emeği nasıl fark ettiğimiz…" },
    { type: "p", text: "Bunların her biri topluluk kültürünü şekillendiriyor." },
    { type: "p", text: "Farklı alanlarda, derneklerden okullara, özel kuruluşlardan çeşitli eğitim çalışmalarına kadar pek çok topluluk deneyimim oldu. Bu deneyimler, birlikte öğrenmenin farklı boyutlarını görmemi sağladı. Dinlemek, ihtiyaçları fark etmek, anlaşmazlıklarla ilişki kurmak ve birbirimize alan açmak, ortak yaşamın önemli parçaları." },
    { type: "p", text: "Zaman içinde tekrarlanan bu davranışlar, topluluğun kendine özgü kültürünü oluşturuyor." },
    { type: "h2", text: "Nasıl bir topluluk olmak istiyoruz?" },
    { type: "p", text: "Bacon'ın kitabı, topluluk oluşturmanın ilişkileri beslemek, katılımı desteklemek, ortak bir yön duygusu geliştirmek ve insanların katkı sunabileceği alanlar yaratmakla güçlendiğini hatırlatıyor." },
    { type: "p", text: "Ethos kavramı da topluluklara şu soruyla bakmamı sağlıyor:" },
    { type: "strong", text: "Birlikte nasıl var oluyoruz?" },
    { type: "p", text: "Bir topluluğun karakteri, o topluluktaki kişilerin birbirleriyle kurduğu ilişkilerde, paylaştığı sorumluluklarda ve birlikte yarattığı deneyimlerde şekilleniyor." },
    { type: "p", text: "Bu, topluluklar üzerine düşüncelerimi paylaştığım ilk yazı. Okuduklarımı, öğrendiklerimi ve deneyimlerimden geriye kalan soruları burada bir araya getirmek istiyorum. İlk adımı ethos kavramıyla atmak benim için heyecan verici. Umarım bu yazılar, birlikte nasıl var olduğumuz üzerine yeni sorular sormamıza vesile olur." }
  ]
}];

const MAILCHIMP_URL = "https://zeynepzumbul.us5.list-manage.com/subscribe/post-json?u=094ac66de559e740d735ea0f8&id=e17b3b6c8d&f_id=009ebeedf0";

function BultenModal({ onClose }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    setStatus('loading');

    const callbackName = `mc_cb_${Date.now()}`;
    const url = `${MAILCHIMP_URL}&EMAIL=${encodeURIComponent(email)}&c=${callbackName}`;

    window[callbackName] = (data) => {
      delete window[callbackName];
      document.getElementById(callbackName)?.remove();
      if (data.result === 'success') {
        setStatus('success');
      } else {
        setStatus('error');
        setMessage(data.msg?.replace(/<[^>]+>/g, '') ?? 'Bir hata oluştu.');
      }
    };

    const script = document.createElement('script');
    script.id = callbackName;
    script.src = url;
    script.onerror = () => {
      delete window[callbackName];
      script.remove();
      setStatus('error');
      setMessage('Bağlantı hatası. Lütfen tekrar deneyin.');
    };
    document.body.appendChild(script);
  }, [email]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-2">
          <h2 className="text-xl font-bold text-stone-900">Bültene Abone Ol</h2>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 transition text-2xl leading-none ml-4"
          >
            &times;
          </button>
        </div>
        <p className="text-sm text-stone-500 mb-6">
          Zeynep'in yazılarından haberdar olmak için e-postanı bırak.
        </p>

        {status === 'success' ? (
          <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
            Teşekkürler! Bültene başarıyla abone oldunuz. 🎉
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="E-posta adresiniz"
              className="w-full rounded-full border border-stone-300 px-5 py-3 text-sm outline-none focus:border-stone-500"
            />
            {status === 'error' && (
              <p className="text-sm text-red-600">{message}</p>
            )}
            <button
              type="submit"
              disabled={status === 'loading'}
              className="rounded-full bg-[#1a2744] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#243359] disabled:opacity-60"
            >
              {status === 'loading' ? 'Gönderiliyor...' : 'Abone Ol'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

const FORMSPREE_URL = "https://formspree.io/f/xjglkqgy";

function IletisimModal({ onClose }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'success') {
      const t = setTimeout(onClose, 3000);
      return () => clearTimeout(t);
    }
  }, [status, onClose]);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setError('');
    try {
      const res = await fetch(FORMSPREE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setStatus('success');
      } else {
        throw new Error();
      }
    } catch {
      setStatus('error');
      setError('Bir hata oluştu. Lütfen tekrar deneyin.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-2">
          <h2 className="text-xl font-bold text-stone-900">İletişime Geç</h2>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 transition text-2xl leading-none ml-4"
          >
            &times;
          </button>
        </div>
        <p className="text-sm text-stone-500 mb-6">
          Bir projen, sorun ya da işbirliği fikrin mi var? Mesajını bırak.
        </p>

        {status === 'success' ? (
          <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
            Mesajınız iletildi! En kısa sürede dönüş yapacağım. 🙏
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="Ad Soyad"
              className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm outline-none focus:border-[#1a2744]"
            />
            <input
              type="email"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="E-posta"
              className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm outline-none focus:border-[#1a2744]"
            />
            <input
              type="text"
              name="subject"
              required
              value={form.subject}
              onChange={handleChange}
              placeholder="Konu"
              className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm outline-none focus:border-[#1a2744]"
            />
            <textarea
              name="message"
              required
              rows={4}
              value={form.message}
              onChange={handleChange}
              placeholder="Mesajınız"
              className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm outline-none focus:border-[#1a2744] resize-none"
            />
            {status === 'error' && (
              <p className="text-sm text-red-600">{error}</p>
            )}
            <button
              type="submit"
              disabled={status === 'loading'}
              className="rounded-full bg-[#1a2744] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#243359] disabled:opacity-60"
            >
              {status === 'loading' ? 'Gönderiliyor...' : 'Gönder'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

const GALERI_PHOTOS = [
  "/akanresim1.webp",
  "/akanresim2.webp",
  "/akanresim3.webp",
  "/akanresim4.webp",
  "/akanresim5.webp",
  "/akanresim6.webp",
  "/akanresim7.webp",
  "/akanresim8.webp",
];

function GaleriSerit() {
  const [imagesReady, setImagesReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    Promise.all(
      GALERI_PHOTOS.map(src =>
        new Promise(resolve => {
          const img = new Image();
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
          img.src = src;
        })
      )
    ).then(() => {
      if (mounted) setImagesReady(true);
    });

    return () => { mounted = false; };
  }, []);

  const photos = [...GALERI_PHOTOS, ...GALERI_PHOTOS];

  return (
    <section className="galeri-wrapper bg-white py-10">
      <div
        className="galeri-track"
        style={{
          animationPlayState: imagesReady ? "running" : "paused",
          opacity: imagesReady ? 1 : 0,
          transition: "opacity 0.3s",
        }}
      >
        {photos.map((src, i) => (
          <img
            key={i}
            src={src}
            alt=""
            width="400"
            height="280"
            loading="eager"
            decoding="sync"
            className="galeri-foto"
            style={{ width: "auto", height: "280px", objectFit: "cover" }}
            onError={e => { e.currentTarget.style.display = "none"; }}
          />
        ))}
      </div>
    </section>
  );
}

function formatBlogText(text) {
  return text.split(/(https?:\/\/[^\s]+|The Art of Community(?:: Building the New Age of Participation)?|Haklarım Benim Varlığım|Collaboration-Driven Ethos|Becoming Yourself)/g).map((part, i) => /^https?:\/\//.test(part) ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="underline break-all text-[#1a2744]">{part}</a> : /^(The Art of Community|Haklarım Benim Varlığım|Collaboration-Driven Ethos|Becoming Yourself)/.test(part) ? <em key={i}>{part}</em> : part);
}

function BlogArticleRoute() {
  const { slug } = useParams();
  return <BlogArticle post={BLOG_POSTS.find(post => post.id === slug)} />;
}

function BlogPostTags({ post, compact = false }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${compact ? "mb-5 text-xs" : "mt-8 text-sm"}`}>
      {(post.categories ?? [post.category]).map(category => (
        <span key={category} className="rounded-full bg-[#d4e8e1] px-3 py-1 font-medium text-[#1a2744]">{category}</span>
      ))}
      <span className="whitespace-nowrap text-stone-500">{post.date}</span>
    </div>
  );
}

function BlogArticle({ post }) {
  useEffect(() => {
    if (!post) return;
    document.title = `${post.title} | Zeynep Zümbül Yılmaz`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", post.description);
    return () => { document.title = "Zeynep Zümbül"; };
  }, [post]);

  if (!post) return <div className="min-h-screen bg-[#f7f4ee]"><BlogNavbar /><main className="mx-auto max-w-3xl px-6 py-20"><h1 className="text-3xl">Yazı bulunamadı.</h1><Link to="/blog" className="underline">Bloga dön</Link></main></div>;
  return (
    <div className="min-h-screen bg-[#f7f4ee] text-stone-800">
      <BlogNavbar />
      <main className="mx-auto max-w-3xl px-6 md:px-10 py-14 md:py-20">
        <Link to="/blog" className="text-sm text-stone-500 hover:text-[#1a2744]">← Tüm yazılar</Link>
        <BlogPostTags post={post} />
        <h1 className="mt-6 text-3xl md:text-5xl font-semibold leading-tight text-[#1a2744]">{post.title}</h1>
        {post.subtitle && <p className="mt-5 text-lg leading-8 text-stone-600">{post.subtitle}</p>}
        <p className="mt-5 text-sm text-stone-500">{post.author}</p>
        {post.image && <img src={post.image} alt={post.imageAlt || "Birlikte sohbet eden topluluk üyelerinin çizimi"} className="mt-10 w-full aspect-[1200/630] rounded-2xl object-cover" onError={e => { e.currentTarget.style.display = "none"; }} />}
        <div className="mt-12 space-y-6 text-[17px] leading-8 text-stone-700">
          {post.sections.map((section, i) => section.type === "h2"
            ? <h2 key={i} className="pt-5 text-2xl font-semibold leading-snug text-[#1a2744]">{section.text}</h2>
            : section.type === "h3" ? <h3 key={i} className="text-lg font-semibold text-[#1a2744]">{section.text}</h3>
            : section.type === "quote" ? <blockquote key={i} className="border-l-4 border-[#d4e8e1] pl-5 font-medium italic text-[#1a2744]">{section.text}</blockquote>
            : section.type === "strong" ? <p key={i} className="font-semibold text-[#1a2744]">{section.text}</p>
            : section.type === "image" ? <img key={i} src={section.src} alt={section.alt} width={1200} height={630} loading="lazy" decoding="async" className="h-auto w-full rounded-2xl" />
            : <p key={i}>{formatBlogText(section.text)}</p>)}
        </div>
        {post.resources && (
          <section aria-labelledby="blog-resources-heading" className="mt-12 rounded-2xl border border-[#c6dbd3] bg-[#edf6f1] p-5 sm:p-7">
            <h2 id="blog-resources-heading" className="text-2xl font-semibold text-[#1a2744]">Kaynaklar</h2>
            <a href={post.resources.download.src} download className="mt-4 flex w-fit max-w-full items-center gap-2 rounded-xl bg-[#1a2744] px-4 py-3 text-sm font-semibold text-white hover:bg-[#24375a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1a2744]">
              <Download size={18} className="shrink-0" aria-hidden="true" />
              {post.resources.download.text}
            </a>
            <p className="mt-5 border-t border-[#c6dbd3] pt-4 text-sm leading-6 text-stone-700">{post.resources.citation}</p>
          </section>
        )}
      </main>
    </div>
  );
}

function BlogPage() {
  return (
    <div className="min-h-screen bg-[#f7f4ee] text-stone-800">
      <BlogNavbar />
      <main className="mx-auto max-w-7xl px-8 md:px-16 py-20 md:py-28">
        <div className="mb-12"><h1 className="text-4xl font-semibold tracking-tight text-[#1a2744] md:text-5xl">Blog</h1><p className="mt-3 text-base text-stone-500">Düşünceler, deneyimler ve notlar.</p></div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {BLOG_POSTS.map(post => (
            <Link to={`/blog/${post.id}`} key={post.id} className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
              {post.image && <img src={post.image} alt="" className="w-full aspect-[1200/630] object-cover" onError={e => { e.currentTarget.style.display = "none"; }} />}
              <div className="flex flex-1 flex-col p-7">
                <BlogPostTags post={post} compact />
                <h2 className="text-lg font-semibold text-stone-900 leading-snug mb-3 group-hover:text-[#1a2744]">{post.title}</h2>
                <p className="text-sm leading-7 text-stone-500 flex-1">{post.excerpt}</p>
                <span className="mt-6 flex items-center gap-1.5 text-sm font-medium text-[#1a2744]">Devamını oku <ChevronRight size={15} /></span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}

function BlogNavbar() {
  return (
    <header className="bg-white px-8 md:px-16 py-4 border-b border-stone-100">
      <div className="mx-auto max-w-7xl flex items-center justify-between">
        <Link to="/" className="group flex items-center gap-2 text-sm text-stone-500 hover:text-stone-900 transition">
          <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          Ana Sayfa
        </Link>
        <div className="text-right">
          <p className="text-base font-semibold tracking-tight text-stone-900">Zeynep Zümbül</p>
          <p className="text-xs text-stone-500 mt-0.5">Blog</p>
        </div>
      </div>
    </header>
  );
}

function Analytics() {
  const location = useLocation();
  useEffect(() => {
    if (typeof window.gtag !== "function") return;
    window.gtag("event", "page_view", {
      page_path: location.pathname + location.search,
      page_title: document.title,
    });
  }, [location]);
  return null;
}

export default function App() {
  return (
    <>
      <Analytics />
      <Routes>
        <Route path="/" element={<SiddetsizIletisimSitesi />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogArticleRoute />} />
        <Route path="/nvc-kartlari" element={<NvcKartlari />} />
      </Routes>
    </>
  );
}

function SiddetsizIletisimSitesi() {
  const [showBulten, setShowBulten] = useState(false);
  const [showIletisim, setShowIletisim] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const services = [
    {
      title: "Derin Bağlantı",
      description:
        "Kendi duygularınızı ve ihtiyaçlarınızı daha net duyabilmeniz, zor konuşmalara daha açıklıkla yaklaşabilmeniz için bire bir alan.",
      icon: Heart,
    },
    {
      title: "Topluluk",
      description:
        "Çiftler, yakın ilişkiler ve aileler için daha güvenli, duyulmuş ve bağ kuran bir iletişim pratiği geliştirmeye yönelik görüşmeler.",
      icon: MessageCircleHeart,
    },
    {
      title: "Kolaylaştırıcılık",
      description:
        "Topluluklar, ekipler ve kurumlar için deneyimsel atölyeler, kolaylaştırıcılık ve birlikte öğrenme alanları.",
      icon: Users,
    },
  ];

  const highlights = [
    "Schiedam, Hollanda merkezli",
    "Çoğunlukla online çalışmalar",
    "Türkçe ve uluslararası topluluklarla çalışma imkânı",
  ];

  const principles = [
    "Yargının ötesine geçerek duymak",
    "Duygu ve ihtiyaç dilini güçlendirmek",
    "Empati ve öz-empati pratiği geliştirmek",
    "Çatışmayı kopuş değil, temas fırsatı olarak ele almak",
  ];

  const steps = [
    {
      title: "Tanışma",
      description: "İhtiyacın, niyetin ve birlikte nasıl çalışılabileceği üzerine kısa bir ilk temas.",
    },
    {
      title: "Derinleşme",
      description: "Tekrarlayan örüntüleri, zor konuşmaları ve ihtiyaçları birlikte görünür kılan süreç.",
    },
    {
      title: "Entegrasyon",
      description: "Günlük hayata taşınabilecek pratikler, ilişkilerde uygulanabilir yeni bir dil ve ritim.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f4ee] text-stone-800 selection:bg-stone-900 selection:text-white">

      {/* NAVBAR */}
      <header className="bg-white px-8 md:px-16 py-4 relative z-40">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <div>
            <p className="text-base font-semibold tracking-tight text-stone-900">Zeynep Zümbül</p>
            <p className="text-xs text-stone-500 mt-0.5">Topluluk Mimarı · Kolaylaştırıcı · Öğrenme Tasarımcısı</p>
          </div>
          <div className="flex items-center gap-4">
            {/* Masaüstü nav */}
            <nav className="hidden md:flex items-center gap-7 text-sm text-stone-600">
              <a href="/#hakkinda" className="transition hover:text-stone-900">Hakkımda</a>
              <a href="/#hizmetler" className="transition hover:text-stone-900">Çalışma Alanları</a>
              <Link to="/blog" className="transition hover:text-stone-900">Blog</Link>
              <Link to="/nvc-kartlari" className="transition hover:text-stone-900">İhtiyaç Kartları</Link>
              <a href="/#iletisim" className="transition hover:text-stone-900">İletişim</a>
            </nav>
            <a
              href="#iletisim"
              className="hidden md:inline-flex rounded-full bg-[#1a2744] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#243359]"
            >
              Tanışma Görüşmesi
            </a>
            {/* Hamburger butonu — sadece mobil */}
            <button
              onClick={() => setMobileMenuOpen(o => !o)}
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 text-stone-700 transition hover:bg-stone-50"
              aria-label="Menüyü aç"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobil menü */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-white border-t border-stone-100 shadow-lg px-8 py-6 flex flex-col gap-5">
            <a
              href="/#hakkinda"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-stone-700 hover:text-stone-900 transition"
            >
              Hakkımda
            </a>
            <a
              href="/#hizmetler"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-stone-700 hover:text-stone-900 transition"
            >
              Çalışma Alanları
            </a>
            <Link
              to="/blog"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-stone-700 hover:text-stone-900 transition"
            >
              Blog
            </Link>
            <Link
              to="/nvc-kartlari"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-stone-700 hover:text-stone-900 transition"
            >
              İhtiyaç Kartları
            </Link>
            <a
              href="/#iletisim"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-medium text-stone-700 hover:text-stone-900 transition"
            >
              İletişim
            </a>
            <a
              href="/#iletisim"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1 rounded-full bg-[#1a2744] px-5 py-3 text-sm font-medium text-white text-center transition hover:bg-[#243359]"
            >
              Tanışma Görüşmesi
            </a>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="bg-[#d4e8e1] py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-8 md:px-16">
          <div className="grid items-center gap-12 lg:grid-cols-2">

            {/* SOL: METİN */}
            <div>
              <h1 className="text-4xl font-semibold leading-tight tracking-tight text-[#1a2744] md:text-5xl">
                Bağ kurmayı, öğrenmeyi ve birlikte dönüşmeyi mümkün kılan deneyimler tasarlıyorum.
              </h1>
              <p className="mt-6 text-base leading-7 text-stone-700">
                Bireyler, ekipler ve topluluklar için güvenli iletişim ve öğrenme alanları açıyorum. İletişimi ve ilişkileri derin, açık ve anlamlı hale getiren süreçler tasarlıyorum.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="#iletisim"
                  className="rounded-full bg-[#1a2744] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#243359]"
                >
                  Tanışma Görüşmesi
                </a>
                <a
                  href="#hizmetler"
                  className="rounded-full bg-[#1a2744] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#243359]"
                >
                  Çalışma Alanları
                </a>
              </div>
            </div>

            {/* SAĞ: FOTOĞRAF */}
            <div className="flex justify-center lg:justify-end">
              <div className="overflow-hidden rounded-3xl bg-white shadow-md">
                <img
                  src="/zeynep-zumbul-1.jpeg"
                  alt="Zeynep Zümbül"
                  className="block h-[420px] w-[360px] object-cover object-center md:h-[500px] md:w-[420px]"
                />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ÇALIŞMA ALANLARI */}
      <section id="hizmetler" className="bg-[#fef9c3] py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-8 md:px-16">
          <h2 className="text-center text-4xl font-semibold tracking-tight text-[#1a2744] md:text-5xl">
            Çalışma Alanlarım
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            <div className="rounded-2xl bg-white p-7 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4e8e1]">
                <Users className="h-6 w-6 text-[#1a2744]" />
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-[#1a2744]">Topluluk Tasarımı</h3>
              <p className="mt-3 text-sm leading-7 text-stone-600">Toplulukların bağ kurmasını, katılım göstermesini ve birlikte üretmesini destekleyen süreçler tasarlıyorum.</p>
            </div>

            <div className="rounded-2xl bg-white p-7 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4e8e1]">
                <BookOpen className="h-6 w-6 text-[#1a2744]" />
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-[#1a2744]">Öğrenme Tasarımı</h3>
              <p className="mt-3 text-sm leading-7 text-stone-600">Deneyimleyerek öğrenmeyi ve kalıcı dönüşümü destekleyen programlar geliştiriyorum.</p>
            </div>

            <div className="rounded-2xl bg-white p-7 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4e8e1]">
                <Lightbulb className="h-6 w-6 text-[#1a2744]" />
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-[#1a2744]">Kolaylaştırıcılık</h3>
              <p className="mt-3 text-sm leading-7 text-stone-600">Grupların birlikte düşünebildiği, duyulabildiği ve ilerleyebildiği güvenli alanlar açıyorum.</p>
            </div>

            <div className="rounded-2xl bg-white p-7 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4e8e1]">
                <Heart className="h-6 w-6 text-[#1a2744]" />
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-[#1a2744]">Derin Dinleme</h3>
              <p className="mt-3 text-sm leading-7 text-stone-600">Empati ve ihtiyaçlar odağında, Şiddetsiz İletişim yaklaşımından ilham alan deneyimler tasarlıyorum.</p>
            </div>

          </div>
        </div>
      </section>

      {/* BALONCUK BÖLÜMÜ */}
      <section className="bg-[#f8f8f8] py-20 md:py-28 overflow-hidden">
        <div className="mx-auto max-w-7xl px-8 md:px-16">
          <div className="grid items-center gap-12 lg:grid-cols-2">

            {/* SOL: METİN */}
            <div>
              <h2 className="text-3xl font-semibold leading-tight tracking-tight text-[#1a2744] md:text-4xl">
                Şunlardan biriyle mi ilgileniyorsunuz?
              </h2>
              <button
                onClick={() => setShowIletisim(true)}
                className="mt-8 inline-block rounded-full bg-[#1a2744] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#243359]"
              >
                Benimle İletişime Geçebilirsin
              </button>
            </div>

            {/* SAĞ: BALONCUKLAR */}
            <FloatingBubbles />
          </div>
        </div>
      </section>

      <section id="hakkinda" className="bg-[#e8d5c4] py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-8 md:px-16">
          <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-20">

            {/* SOL: METİN */}
            <div>
              <h2 className="text-4xl font-bold tracking-tight text-stone-900 md:text-5xl">
                Hakkımda
              </h2>
              <div className="mt-8 space-y-5 text-base leading-8 text-stone-700">
                <p>
                  Bağ kurmanın mümkün olduğu alanlar tasarlıyorum.
                  İnsanların kendileriyle ve birbirleriyle açık, güvenli ve anlamlı şekilde buluşabildiği alanlar yaratmak, işimin özü. Atölyeler, programlar ve topluluk deneyimleri aracılığıyla insanların birlikte düşünebildiği, öğrenebildiği ve üretebildiği süreçlerin içinde oluyorum.
                </p>
                <p>
                  İstanbul Üniversitesi İşletme Fakültesi'nde davranış bilimleri ve örgütsel davranışla tanışınca asıl merakım netleşti: İnsanlar bir arada nasıl var olur? Bir yapıyı gerçekten ayakta tutan nedir? Zamanla fark ettim ki bu sorular beni hep aynı yere götürüyor: İnsanlar arasındaki bağın nasıl kurulduğuna.
                </p>
                <p>
                  2018'de bu soruları pratiğe dökmek için yaratıcı topluluk odaklı inovasyon platformu olan Nexlab'i kurdum. Birlikte öğrenme ve üretme süreçleri kurguladım, girişimlere Şiddetsiz İletişimden ilhamla iletişim eğitimleri verdim. Nexlab, bugün yaptığım işin temellerini attığım yerdi.
                </p>
                <p>
                  Ardından Müzikist'te topluluk ve projeler koordinatörü olarak gönüllülük programları, topluluk etkinlikleri ve doğa-inziva kampları üzerine çalıştım. Şiddetsiz İletişim Festivali'nde organizasyon ekibinin bir parçası oldum ve o deneyim, bu yolda olmak istediğimi bir kez daha doğruladı.
                </p>
                <p>
                  Bugün kolaylaştırıcılık, topluluk tasarımı, öğrenme tasarımı ve derin dinleme alanlarında çalışıyorum. Odağım hep aynı: iletişimi açık, ilişkileri derin, toplulukları canlı kılmak.
                </p>
              </div>
            </div>

            {/* SAĞ: FOTOĞRAF + BUTON */}
            <div className="flex flex-col items-center gap-6">
              <img
                src="/3e9998c5-1022-4910-8f64-1db2b57bbcb1.png"
                alt="Zeynep Zümbül"
                className="w-full max-w-sm object-cover"
              />
              <button
                onClick={() => setShowIletisim(true)}
                className="rounded-full border border-stone-400 bg-white px-6 py-3 text-sm font-medium text-stone-900 transition hover:bg-stone-50"
              >
                Benimle İletişime Geçebilirsin
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* KAYAN FOTOĞRAF GALERİSİ */}
      <GaleriSerit />

      {/* CTA BÖLÜMÜ */}
      <section className="bg-[#78350f] py-20 md:py-28 px-8 md:px-16">
        <div className="mx-auto max-w-4xl">

          {/* Alıntı */}
          <p className="text-center text-xl italic leading-relaxed text-white md:text-2xl">
            &ldquo;İnsanların kendileriyle ve birbirleriyle bağ kurmasını kolaylaştıran deneyimler tasarlayalım.&rdquo;
          </p>

          {/* İki kart */}
          <div className="mt-14 grid gap-6 md:grid-cols-2">

            <div className="rounded-[2rem] border-2 border-white/60 px-8 py-10 flex flex-col items-start gap-6">
              <h3 className="text-3xl font-bold text-white leading-tight">Bir projen mi var?</h3>
              <button
                onClick={() => setShowIletisim(true)}
                className="rounded-full bg-white px-6 py-2.5 text-sm font-medium text-[#78350f] transition hover:bg-white/90"
              >
                Benimle İletişime Geçebilirsin
              </button>
            </div>

            <div className="rounded-[2rem] border-2 border-white/60 px-8 py-10 flex flex-col items-start gap-6">
              <h3 className="text-3xl font-bold text-white leading-tight">Neler mi yazıyorum?</h3>
              <button
                onClick={() => setShowBulten(true)}
                className="rounded-full bg-white px-6 py-2.5 text-sm font-medium text-[#78350f] transition hover:bg-white/90"
              >
                Bültene Katılabilirsin
              </button>
            </div>

          </div>
        </div>
      </section>

      <footer id="iletisim" className="bg-white px-8 md:px-16 py-16 md:py-20">
        <div className="mx-auto max-w-xl flex flex-col items-center gap-8">

          {/* İsim */}
          <p className="text-2xl font-bold tracking-tight text-stone-900">Zeynep Zümbül</p>

          {/* Sosyal medya ikonları */}
          <div className="flex items-center gap-4">
            <a
              href="https://www.linkedin.com/in/zeynep-zümbül"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 text-stone-900 transition hover:opacity-50"
            >
              <Linkedin size={20} />
            </a>
            <a
              href="https://www.instagram.com/zeynepzumbl"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 text-stone-900 transition hover:opacity-50"
            >
              <Instagram size={20} />
            </a>
            <a
              href="mailto:hello@zeynepzumbul.com"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 text-stone-900 transition hover:opacity-50"
            >
              <Mail size={20} />
            </a>
          </div>

          {/* Ayraç */}
          <hr className="w-full border-stone-200" />

          {/* Copyright */}
          <p className="text-sm text-stone-400">2026 &copy; Zeynep Zümbül</p>

        </div>
      </footer>

      {showBulten && <BultenModal onClose={() => setShowBulten(false)} />}
      {showIletisim && <IletisimModal onClose={() => setShowIletisim(false)} />}
    </div>
  );
}
