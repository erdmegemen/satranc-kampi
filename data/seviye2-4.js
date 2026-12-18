export const MORE = [
 {
  "id": "l2",
  "title": "Tuzak Kur",
  "goal": "Rakibin göremediği çatal, çivi ve şiş tuzaklarıyla bedava taş kazan.",
  "boss": "chess.com'da 600 Elo bota karşı kazan.",
  "lessons": [
   {
    "id": "l2-1",
    "title": "Çatal",
    "idea": "Tek taşla iki hedefe birden saldır.",
    "slogan": "BİR HAMLE, İKİ HEDEF",
    "intro": [
     {
      "fen": "4k3/1r6/8/5N2/8/8/8/4K3 w - - 0 1",
      "text": "Arkadaşın bunu görmeyecek… 👀 Bir <b>at</b> aynı anda <b>iki taşa</b> saldırırsa ne olur?",
      "arrows": [
       [
        "f5",
        "d6",
        "g"
       ]
      ],
      "hl": [
       [
        "e8",
        "y"
       ],
       [
        "b7",
        "y"
       ]
      ]
     },
     {
      "fen": "4k3/1r6/8/5N2/8/8/8/4K3 w - - 0 1",
      "text": "Şah <b>e8</b>'de, kale <b>b7</b>'de. Sence at hangi kareye gitsin ki ikisini birden vursun? 🤔"
     },
     {
      "fen": "4k3/1r6/8/5N2/8/8/8/4K3 w - - 0 1",
      "text": "Cevap <b>d6</b>! Atın L zıplayışı hem şaha hem kaleye yetişir. Atı d6’ya sen oynat 👇",
      "move": "Nd6+",
      "after": "<b>ÇATAL!</b> Şah kaçmak zorunda, kale yalnız kaldı.",
      "afterArrows": [
       [
        "d6",
        "e8",
        "r"
       ],
       [
        "d6",
        "b7",
        "r"
       ]
      ]
     },
     {
      "fen": "8/1r2k3/3N4/8/8/8/8/4K3 w - - 2 2",
      "text": "Şah kaçtı. Şimdi kaleyi al!",
      "move": "Nxb7",
      "after": "Bedava kale 🎉 Tek hamle, iki hedef."
     },
     {
      "fen": "8/1N2k3/8/8/8/8/8/4K3 b - - 0 2",
      "text": "<span class=\"slog\">BİR HAMLE, İKİ HEDEF</span><br>Hep sor: <b>şah, vezir, kale</b> aynı atın menzilinde mi? Piyon da çatallar!"
     }
    ],
    "exercises": [
     {
      "fen": "4k3/1r6/8/5N2/8/8/8/4K3 w - - 0 1",
      "moves": [
       "Nd6+",
       "Ke7",
       "Nxb7"
      ],
      "accept": [],
      "q": "At ile şahı ve kaleyi aynı anda vur!",
      "hint": "Şah e8, kale b7. İkisini de vuran kareyi ara.",
      "explain": "Nd6+ şaha çekti, kale de b7'de vuruldu. Şah kaçınca Nxb7!"
     },
     {
      "fen": "q3k3/8/8/1N6/8/8/8/4K3 w - - 0 1",
      "moves": [
       "Nc7+",
       "Kd7",
       "Nxa8"
      ],
      "accept": [],
      "q": "Şahı ve veziri çatalla!",
      "hint": "c7 karesi hem e8'e hem a8'e uzanır.",
      "explain": "Nc7+ şah ve vezire çatal. Vezir bedava!"
     },
     {
      "fen": "4k3/8/3r1n2/8/4P3/8/8/6K1 w - - 0 1",
      "moves": [
       "e5",
       "Re6",
       "exf6"
      ],
      "accept": [],
      "q": "Piyon da çatal atar! İki taşı birden vur.",
      "hint": "Piyonu bir kare ilerlet; d6 ve f6'ya saldırır.",
      "explain": "e5 hem kaleye hem ata saldırdı. Biri kaçar, diğeri düşer!"
     },
     {
      "fen": "6k1/3q4/8/8/4N3/8/8/6K1 w - - 0 1",
      "moves": [
       "Nf6+",
       "Kg7",
       "Nxd7"
      ],
      "accept": [],
      "q": "Şahı ve veziri tek atla vur!",
      "hint": "Şah g8, vezir d7. Her ikisine bakan kare f6.",
      "explain": "Nf6+ şah ve vezir çatalı. Şah kaçınca vezir düşer."
     },
     {
      "fen": "7k/8/8/8/1n6/8/8/R3K3 b - - 0 1",
      "moves": [
       "Nc2+",
       "Kd2",
       "Nxa1"
      ],
      "accept": [],
      "q": "Siyahla çatal at: şahı ve kaleyi vur!",
      "hint": "Beyaz şah e1, kale a1. İkisine birden uzanan kare c2.",
      "explain": "Nc2+ şaha çekti, kale a1 de vuruldu. Çatal siyahla da çalışır!"
     }
    ]
   },
   {
    "id": "l2-2",
    "title": "Çivi",
    "idea": "Çivilenen taş kıpırdayamaz; ona saldır.",
    "slogan": "KIPIRDARSA KAYBEDER",
    "intro": [
     {
      "fen": "4k3/3n4/8/1B6/8/8/8/4K3 b - - 1 1",
      "text": "Rakibin atı yapıştı 😮 Kıpırdarsa <b>şahı</b> yersin. Buna <b>ÇİVİ</b> denir.",
      "arrows": [
       [
        "b5",
        "d7",
        "y"
       ],
       [
        "d7",
        "e8",
        "r"
       ]
      ],
      "hl": [
       [
        "d7",
        "y"
       ]
      ]
     },
     {
      "fen": "4k3/3n4/8/8/8/8/4B3/4K3 w - - 0 1",
      "text": "Fil e2'de. Çivi kurmak için sence nereye gitmeli? 🤔 (At fil ile şahın arasında kalsın.)"
     },
     {
      "fen": "4k3/3n4/8/8/8/8/4B3/4K3 w - - 0 1",
      "text": "<b>Bb5</b>! At, fil ile şah arasında sıkıştı.",
      "move": "Bb5",
      "after": "Çivi tamam. At giderse şah açıkta kalır — <b>kural yasaklar!</b>",
      "afterArrows": [
       [
        "b5",
        "e8",
        "r"
       ]
      ]
     },
     {
      "fen": "4k3/3n4/8/1B2P3/8/8/8/4K3 w - - 0 1",
      "text": "Çivili atı nasıl avlarız? <b>Piyonla</b> saldır: kaçamaz!",
      "move": "e6",
      "after": "Piyon saldırıyor, at kıpırdayamıyor.",
      "afterArrows": [
       [
        "e6",
        "d7",
        "g"
       ]
      ]
     },
     {
      "fen": "8/3nk3/4P3/1B6/8/8/8/4K3 w - - 1 2",
      "text": "Şah yardıma geldi ama geç. Al!",
      "move": "exd7",
      "after": "At düştü. <b>Çivi = bedava taş.</b>"
     },
     {
      "fen": "8/3Pk3/8/1B6/8/8/8/4K3 b - - 0 2",
      "text": "<span class=\"slog\">KIPIRDARSA KAYBEDER</span><br>Rakibin taşı çivilendiyse ona saldır, o gidemez!"
     }
    ],
    "exercises": [
     {
      "fen": "4k3/8/4n3/8/3P4/8/8/4R1K1 w - - 0 1",
      "moves": [
       "d5",
       "Kd7",
       "dxe6+"
      ],
      "accept": [],
      "q": "At e6 çivili! Piyonla saldır.",
      "hint": "Kale e1 şaha bakıyor, at arada. d piyonunu ilerlet.",
      "explain": "d5 çivili ata saldırdı. At kaçamadı, bedava!"
     },
     {
      "fen": "3k4/3q4/8/8/8/8/8/R3K3 w - - 0 1",
      "moves": [
       "Rd1",
       "Qxd1+",
       "Kxd1"
      ],
      "accept": [],
      "q": "Kaleyle veziri şaha çivile!",
      "hint": "d dosyasına kaleyi koy: şah d8, vezir d7.",
      "explain": "Rd1 veziri çiviledi. Vezir kale ile takas olur: 9 puana karşı 5!"
     },
     {
      "fen": "4k3/8/8/3p4/1b6/2N5/8/4K3 b - - 0 1",
      "moves": [
       "d4",
       "Kf1",
       "dxc3"
      ],
      "accept": [],
      "q": "At c3 çivili. Piyonla saldır!",
      "hint": "Fil b4 atı şaha çivilemiş. d piyonu c3'ü vurur.",
      "explain": "d4 çivili ata saldırdı. At gidemedi, dxc3!"
     },
     {
      "fen": "3k4/3b4/8/4N3/8/8/8/3RK3 w - - 0 1",
      "moves": [
       "Nxd7"
      ],
      "accept": [],
      "q": "Filin kaçışı yok. Al!",
      "hint": "Kale d dosyasında fili çivilemiş. Kim alabilir?",
      "explain": "Nxd7! Şah geri alamaz çünkü kale d dosyasını tutuyor."
     },
     {
      "fen": "4k3/3n4/8/1B2P3/8/8/8/4K3 w - - 0 1",
      "moves": [
       "e6",
       "Ke7",
       "exd7"
      ],
      "accept": [],
      "q": "Çivili atı piyonla yakala!",
      "hint": "Fil b5 atı çivilemiş. Piyonu e6'ya it.",
      "explain": "e6 çivili ata saldırdı; at kaçamaz. exd7 ile bedava taş."
     }
    ]
   },
   {
    "id": "l2-3",
    "title": "Şiş ve açık şah",
    "idea": "Önde değerli taşı kaçır, arkadakini al.",
    "slogan": "ÖNDEKİ KAÇAR, ARKADAKİ DÜŞER",
    "intro": [
     {
      "fen": "8/3k3r/8/8/8/8/8/1R2K3 w - - 0 1",
      "text": "Şah önde, kale arkada 😈 Şaha çek, şah kaçsın, <b>arkadaki taş</b> bedava! Buna <b>ŞİŞ</b> denir.",
      "arrows": [
       [
        "b1",
        "b7",
        "g"
       ]
      ],
      "hl": [
       [
        "d7",
        "r"
       ],
       [
        "h7",
        "y"
       ]
      ]
     },
     {
      "fen": "8/3k3r/8/8/8/8/8/1R2K3 w - - 0 1",
      "text": "Sence kaleyi hangi kareye koyup şaha çekelim ki arkadaki kale hizada kalsın? 🤔"
     },
     {
      "fen": "8/3k3r/8/8/8/8/8/1R2K3 w - - 0 1",
      "text": "<b>Rb7+</b>! Şah kaçmak zorunda.",
      "move": "Rb7+",
      "after": "Kebap gibi: önde şah, arkada kale 🍢",
      "afterArrows": [
       [
        "b7",
        "h7",
        "g"
       ]
      ]
     },
     {
      "fen": "8/1R5r/4k3/8/8/8/8/4K3 w - - 2 2",
      "text": "Şah çekildi, hat açıldı. Kaleyi al!",
      "move": "Rxh7",
      "after": "Öndeki kaçtı, arkadaki düştü."
     },
     {
      "fen": "4k3/1q6/8/8/4N3/8/8/4R1K1 w - - 0 1",
      "text": "Bonus: <b>açık şah</b>! Atın arkasında kale var. At oynar, kale şaha çeker 😮 Sence at nereye?",
      "arrows": [
       [
        "e1",
        "e8",
        "y"
       ]
      ]
     },
     {
      "fen": "4k3/1q6/8/8/4N3/8/8/4R1K1 w - - 0 1",
      "text": "<b>Nd6+</b>: at gidince kale şaha çeker, at da veziri vurur!",
      "move": "Nd6+",
      "after": "Çifte şah! Şah kaçar, vezir düşer.",
      "afterArrows": [
       [
        "d6",
        "b7",
        "r"
       ]
      ]
     },
     {
      "fen": "3k4/1N6/8/8/8/8/8/4R1K1 b - - 0 2",
      "text": "<span class=\"slog\">ÖNDEKİ KAÇAR, ARKADAKİ DÜŞER</span><br>Aynı hizada iki taş görünce şişi ara."
     }
    ],
    "exercises": [
     {
      "fen": "4k2r/8/8/8/8/8/8/R3K3 w - - 0 1",
      "moves": [
       "Ra8+",
       "Kd7",
       "Rxh8"
      ],
      "accept": [],
      "q": "Şaha çek, arkadaki kaleyi kap!",
      "hint": "Kale a8'e gitsin: şah önde, kale arkada.",
      "explain": "Ra8+ şiş! Şah kaçınca hat açıldı: Rxh8."
     },
     {
      "fen": "8/4r3/3k4/8/8/8/8/2B4K w - - 0 1",
      "moves": [
       "Ba3+",
       "Kd7",
       "Bxe7"
      ],
      "accept": [],
      "q": "Filiyle şaha çek, arkadaki kaleyi al!",
      "hint": "Şah d6, kale e7 aynı çapraz hatta. Fil a3'e.",
      "explain": "Ba3+ şiş: şah kaçtı, Bxe7 kale bedava."
     },
     {
      "fen": "r5k1/8/8/8/8/8/8/4K2R b - - 0 1",
      "moves": [
       "Ra1+",
       "Kd2",
       "Rxh1"
      ],
      "accept": [],
      "q": "Siyahla şiş: şaha çek, kaleyi kap!",
      "hint": "Kale a1'e gidip şaha çeksin. Arkada h1 kalesi var.",
      "explain": "Ra1+ şiş! Şah kaçtı, Rxh1."
     },
     {
      "fen": "4k3/1q6/8/8/4N3/8/8/4R1K1 w - - 0 1",
      "moves": [
       "Nd6+",
       "Kd8",
       "Nxb7+"
      ],
      "accept": [],
      "q": "Açık şah: atı oynat, vezir de düşsün!",
      "hint": "At d6'ya gidince hem kale hem at şaha bakar, at vezire de bakar.",
      "explain": "Nd6+ çifte şah! Vezir b7 bedava."
     },
     {
      "fen": "4r1k1/8/8/8/4n3/6Q1/8/4K3 b - - 0 1",
      "moves": [
       "Nxg3+"
      ],
      "accept": [],
      "q": "Atla vezirini al, aynı anda kale şaha çeksin!",
      "hint": "At e4 kale e8'in önünde. Vezir g3'ü kimse korumuyor.",
      "explain": "Nxg3+ vezir bedava, üstüne açık şah. Kale arkada gizliydi!"
     }
    ]
   }
  ],
  "quiz": [
   {
    "fen": "6k1/3r4/8/8/4N3/8/8/6K1 w - - 0 1",
    "moves": [
     "Nf6+",
     "Kg7",
     "Nxd7"
    ],
    "accept": [],
    "q": "Atla şahı ve kaleyi tek hamlede vur.",
    "hint": "f6 karesi şaha ve d7'ye bakar.",
    "explain": "Çatal! Nf6+ ve kale gitti."
   },
   {
    "fen": "4k3/8/3r1r2/8/4P3/8/8/6K1 w - - 0 1",
    "moves": [
     "e5",
     "Rde6",
     "exf6"
    ],
    "accept": [],
    "q": "Piyon iki kaleyi birden vurur. Nasıl?",
    "hint": "Piyonu e5'e it.",
    "explain": "Piyon çatalı: bir kale kaçar, diğeri düşer."
   },
   {
    "fen": "4k3/3n4/8/1B6/8/8/8/3RK3 w - - 0 1",
    "moves": [
     "Rxd7"
    ],
    "accept": [],
    "q": "At çivili. Kaleyle al!",
    "hint": "Fil b5 d7'yi koruyor, şah geri alamaz.",
    "explain": "Rxd7: şah Kxd7 yapamaz çünkü fil koruyor."
   },
   {
    "fen": "3k3r/8/8/8/8/8/8/1R2K3 w - - 0 1",
    "moves": [
     "Rb8+",
     "Kd7",
     "Rxh8"
    ],
    "accept": [],
    "q": "Şiş: şaha çek, arkadaki kaleyi al.",
    "hint": "Kale b8'e: şah d8, kale h8 aynı sırada.",
    "explain": "Rb8+ şiş, Rxh8 bedava kale."
   },
   {
    "fen": "r5k1/8/8/8/8/8/8/4K2Q b - - 0 1",
    "moves": [
     "Ra1+",
     "Kd2",
     "Rxh1"
    ],
    "accept": [],
    "q": "Siyahla şiş: şaha çek, veziri kap.",
    "hint": "Kale a1'e: önde şah, arkada vezir.",
    "explain": "Ra1+ ve Rxh1: vezir bedava!"
   },
   {
    "fen": "3k4/8/8/1q6/3N4/8/8/3R2K1 w - - 0 1",
    "moves": [
     "Nxb5+"
    ],
    "accept": [],
    "q": "Atla veziri al; kale de şaha çeksin!",
    "hint": "At d4'ten b5'e. d dosyası açılır.",
    "explain": "Nxb5+ açık şah ve vezir bedava."
   }
  ]
 },
 {
  "id": "l3",
  "title": "Sağlam Başla",
  "goal": "İlk 8 hamleyi güvenle oyna: merkez, taşları çıkar, rok.",
  "boss": "chess.com'da 800 Elo bota karşı kazan.",
  "lessons": [
   {
    "id": "l3-1",
    "title": "Merkez ve gelişme",
    "idea": "Merkezi tut, taşları çıkar, rok yap.",
    "slogan": "MERKEZ-AT-FİL-ROK",
    "intro": [
     {
      "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      "text": "Arkadaşın ilk hamlelerde rastgele oynayacak 🎲 Sen 3 işi yapacaksın: <b>merkez, taş çıkar, rok</b>.",
      "arrows": [
       [
        "e2",
        "e4",
        "g"
       ]
      ]
     },
     {
      "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      "text": "İlk hamle <b>e4</b>: ortadaki piyon taşlarına yol açar.",
      "move": "e4",
      "after": "Fil ve vezirin yolu açıldı 👀"
     },
     {
      "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
      "text": "Sırada ne var: at mı, vezir mi? Sence? 🤔 İpucu: veziri erken çıkarma, kovalanır!"
     },
     {
      "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
      "text": "<b>Nf3</b>: at merkeze bakar ve e5'e saldırır.",
      "move": "Nf3",
      "after": "Önce küçük taşlar: at, sonra fil."
     },
     {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
      "text": "<b>Bc4</b>: fil ortaya, f7'ye nişan alıyor.",
      "move": "Bc4",
      "after": "İki taş çıktı. Sıra şahı korumaya geliyor.",
      "arrows": [
       [
        "c4",
        "f7",
        "r"
       ]
      ]
     },
     {
      "fen": "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5",
      "text": "Son adım: <b>rok</b>! Şah kenara, kale ortaya.",
      "move": "O-O",
      "after": "<span class=\"slog\">MERKEZ-AT-FİL-ROK</span> Hep bu sırayla."
     }
    ],
    "exercises": [
     {
      "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      "moves": [
       "e4"
      ],
      "accept": [
       "d4"
      ],
      "q": "Merkeze piyonla gir!",
      "hint": "e veya d piyonunu iki kare oynat.",
      "explain": "e4 merkezi tutar ve fil ile vezire yol açar."
     },
     {
      "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
      "moves": [
       "Nf3"
      ],
      "accept": [
       "Nc3",
       "Bc4"
      ],
      "q": "Bir taşını çıkar: at!",
      "hint": "Kral kanadı atı f3'e gider.",
      "explain": "Nf3 e5'e saldırır, gelişme bir adım ileri."
     },
     {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
      "moves": [
       "Bc4"
      ],
      "accept": [
       "Bb5",
       "d4",
       "Nc3"
      ],
      "q": "Filini ortaya çıkar!",
      "hint": "Fili c4'e gönder.",
      "explain": "Bc4 f7'ye nişan alır ve şahı rok için hazırlar."
     },
     {
      "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      "moves": [
       "Nc3"
      ],
      "accept": [],
      "q": "Hâlâ evde duran atı çıkar!",
      "hint": "Vezir kanadı atı c3'e gider.",
      "explain": "Her taş oyunda olmalı. Nc3 son küçük taşı çıkardı."
     },
     {
      "fen": "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5",
      "moves": [
       "O-O"
      ],
      "accept": [],
      "q": "Şahını güvene al: rok yap!",
      "hint": "Şah e1, kale h1 arası boş.",
      "explain": "Rok: şah güvende, kale ortaya geldi."
     }
    ]
   },
   {
    "id": "l3-2",
    "title": "İtalyan planı",
    "idea": "Bc4 ile f7'ye bak, sonra d4 ya da rok.",
    "slogan": "C3-D4 YA DA D3-ROK",
    "intro": [
     {
      "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      "text": "İtalyan Oyunu 🇮🇹 Fil f7'ye bakıyor. Arkadaşın burada çok hata yapar!",
      "arrows": [
       [
        "c4",
        "f7",
        "r"
       ]
      ],
      "hl": [
       [
        "f7",
        "r"
       ]
      ]
     },
     {
      "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      "text": "İki plan var: <b>c3+d4</b> (atak) ya da <b>d3+rok</b> (sakin). Önce atağı öğrenelim."
     },
     {
      "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      "text": "<b>c3</b> ne işe yarar? Sence? 🤔 İpucu: d4'ü destekler.",
      "move": "c3",
      "after": "c3 piyonu d4'ü koruyacak. Hazırlık tamam!",
      "hl": [
       [
        "d4",
        "y"
       ]
      ]
     },
     {
      "fen": "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq - 1 5",
      "text": "Şimdi <b>d4</b>: merkez bizim!",
      "move": "d4",
      "after": "Merkezde piyon, c4'te fil: sağlam duruş 💪"
     },
     {
      "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      "text": "Sakin plan: <b>d3</b>, sonra rok. Daha az risk.",
      "move": "d3",
      "after": "Piyon e4'ü korur. Sıra rokta."
     },
     {
      "fen": "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq - 1 5",
      "text": "<span class=\"slog\">C3-D4 YA DA D3-ROK</span><br>İkisi de iyi. Ama <b>ROK</b> hep unutma!"
     }
    ],
    "exercises": [
     {
      "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      "moves": [
       "c3"
      ],
      "accept": [],
      "q": "Planın ilk adımı: d4'e hazırlan!",
      "hint": "c piyonunu bir kare it.",
      "explain": "c3, d4'ü destekler. Sonraki hamle d4!"
     },
     {
      "fen": "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq - 1 5",
      "moves": [
       "d4"
      ],
      "accept": [],
      "q": "Hazırlık tamam. Merkeze piyonla gir!",
      "hint": "d2 piyonu iki kare gider.",
      "explain": "d4 merkezi alır ve c5 filine saldırır."
     },
     {
      "fen": "r1bqk1nr/ppp2ppp/2np4/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5",
      "moves": [
       "O-O"
      ],
      "accept": [],
      "q": "Sakin plan: şahını güvene al!",
      "hint": "Şah e1, kale h1.",
      "explain": "d3 sonra rok: şah güvenli, kale hazır."
     },
     {
      "fen": "r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1 w kq - 0 6",
      "moves": [
       "c3"
      ],
      "accept": [],
      "q": "Sakin planda sıradaki hamle: c3!",
      "hint": "c piyonu bir kare gider.",
      "explain": "c3 ile d4 hamlesine hazırlanırsın, plan bozulmaz."
     },
     {
      "fen": "r1bqk2r/pppp1ppp/2n2n2/8/1bBPP3/5N2/PP3PPP/RNBQK2R w KQkq - 1 7",
      "moves": [
       "Bd2"
      ],
      "accept": [
       "Nc3"
      ],
      "q": "Şah çekildi! Güvenli bloke et.",
      "hint": "Fil c1'den d2'ye gelip yolu kapatabilir.",
      "explain": "Bd2 şahı korur ve fili takasa zorlar."
     }
    ]
   },
   {
    "id": "l3-3",
    "title": "Siyahla aynala",
    "idea": "e4'e e5, d4'e d5: merkezi aynala.",
    "slogan": "MERKEZİ AYNALA",
    "intro": [
     {
      "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
      "text": "Beyaz e4 oynadı. Sen siyahsın! Cevap çok basit: <b>aynala</b> 🪞",
      "flip": true,
      "arrows": [
       [
        "e2",
        "e4",
        "r"
       ]
      ]
     },
     {
      "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
      "text": "Sence ne oynarsın? 🤔 <b>e5</b>: aynı hamle!",
      "flip": true,
      "move": "e5",
      "after": "Merkez aynalandı. Artık eşitsin."
     },
     {
      "fen": "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1",
      "text": "Beyaz d4 mü oynadı? Yine <b>aynala</b>: d5!",
      "flip": true,
      "move": "d5",
      "after": "Yine merkez senin."
     },
     {
      "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
      "text": "e5 saldırı altında! Hem at çıkar hem koru: <b>Nc6</b>",
      "flip": true,
      "move": "Nc6",
      "after": "Piyon güvende, at oyunda 👍",
      "arrows": [
       [
        "f3",
        "e5",
        "r"
       ]
      ]
     },
     {
      "fen": "rnbqkbnr/ppp1pppp/8/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R b KQkq - 1 2",
      "text": "Atını çıkar: <b>Nf6</b>. Veziri erken çıkarma!",
      "flip": true,
      "move": "Nf6",
      "after": "Merkez sağlam, at çıktı."
     },
     {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
      "text": "<span class=\"slog\">MERKEZİ AYNALA</span><br>e4'e e5, d4'e d5. Sonra at, fil, rok!",
      "flip": true
     }
    ],
    "exercises": [
     {
      "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
      "moves": [
       "e5"
      ],
      "accept": [],
      "q": "Beyaz e4 oynadı. Aynala!",
      "hint": "Aynı piyonu iki kare it.",
      "explain": "e5: merkezde eşitlik."
     },
     {
      "fen": "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1",
      "moves": [
       "d5"
      ],
      "accept": [],
      "q": "Beyaz d4 oynadı. Aynala!",
      "hint": "d piyonunu iki kare it.",
      "explain": "d5: merkezi kapattın."
     },
     {
      "fen": "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
      "moves": [
       "Nc6"
      ],
      "accept": [
       "d6"
      ],
      "q": "e5 piyonunu koru!",
      "hint": "At c6'ya gidip e5'i savunur.",
      "explain": "Nc6 hem koruma hem gelişme."
     },
     {
      "fen": "rnbqkbnr/ppp1pppp/8/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R b KQkq - 1 2",
      "moves": [
       "Nf6"
      ],
      "accept": [
       "Bf5",
       "Bg4"
      ],
      "q": "Bir taşını çıkar!",
      "hint": "Kral kanadı atı f6'ya.",
      "explain": "Nf6 merkezi destekler, gelişme tamam."
     },
     {
      "fen": "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1 b kq - 2 5",
      "moves": [
       "O-O"
      ],
      "accept": [],
      "q": "Şahını güvene al!",
      "hint": "Şah e8, kale h8.",
      "explain": "Rok: şah güvende. Sen de hazırsın."
     }
    ]
   }
  ],
  "quiz": [
   {
    "fen": "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R b KQkq - 0 4",
    "moves": [
     "Nf6"
    ],
    "accept": [
     "d6",
     "Qe7"
    ],
    "q": "Atını çıkar, e4'e baskı yap!",
    "hint": "Kral kanadı atı f6'ya.",
    "explain": "Nf6 gelişme + e4'e saldırı."
   },
   {
    "fen": "r1bqk2r/ppppbppp/2n2n2/4p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5",
    "moves": [
     "O-O"
    ],
    "accept": [],
    "q": "Şahını güvene al.",
    "hint": "Şah e1, kale h1.",
    "explain": "Rok yapıldı."
   },
   {
    "fen": "rnbqkbnr/ppp1pppp/8/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq - 1 2",
    "moves": [
     "Nf6"
    ],
    "accept": [
     "Bf5"
    ],
    "q": "Atını çıkar.",
    "hint": "f6 karesi.",
    "explain": "Nf6: gelişme."
   },
   {
    "fen": "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
    "moves": [
     "Nf6"
    ],
    "accept": [
     "Bc5",
     "a6",
     "d6"
    ],
    "q": "Taşını çıkar.",
    "hint": "Kral kanadı atı.",
    "explain": "Nf6 sağlam gelişme."
   },
   {
    "fen": "r1bqkbnr/pppp1ppp/2n5/8/3pP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 4",
    "moves": [
     "Nxd4"
    ],
    "accept": [
     "Bc4"
    ],
    "q": "Piyonu geri al!",
    "hint": "At d4'ü vurur.",
    "explain": "Nxd4 merkezde at, piyon eşit."
   },
   {
    "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R b KQkq - 5 4",
    "moves": [
     "Bc5"
    ],
    "accept": [
     "Be7",
     "d6"
    ],
    "q": "Filini ortaya çıkar.",
    "hint": "Fil c5'e.",
    "explain": "Bc5 gelişme, f2'ye nişan."
   }
  ]
 },
 {
  "id": "l4",
  "title": "Arkadaşını Yen",
  "goal": "Çoban matını sav, Legal ve Fried Liver tuzaklarını kur.",
  "boss": "chess.com'da 1000 Elo bota karşı kazan.",
  "lessons": [
   {
    "id": "l4-1",
    "title": "Çoban matı savunması",
    "idea": "f7 saldırıdaysa vezirini kov ya da f7'yi koru.",
    "slogan": "F7 NÖBET!",
    "intro": [
     {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
      "text": "Arkadaşın 4 hamlede mat denemesi yapar 😈 Buna <b>Çoban Matı</b> denir. Vezir ve fil f7'ye bakıyor!",
      "flip": true,
      "arrows": [
       [
        "h5",
        "f7",
        "r"
       ],
       [
        "c4",
        "f7",
        "r"
       ]
      ],
      "hl": [
       [
        "f7",
        "r"
       ]
      ]
     },
     {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
      "text": "Sence nasıl durdururuz? 🤔 İpucu: veziri kov!",
      "flip": true
     },
     {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
      "text": "<b>g6</b>: piyon vezire saldırır.",
      "flip": true,
      "move": "g6",
      "after": "Vezir kaçmak zorunda. Mat geçti 😎"
     },
     {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
      "text": "Dikkat! <b>Nf6</b> vezire saldırır ama f7'yi korumaz…",
      "flip": true,
      "move": "Nf6",
      "after": "Şimdi bak ne oluyor 😬"
     },
     {
      "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
      "text": "Vezir f7'de, fil de arkada: şah alamaz.",
      "flip": true,
      "move": "Qxf7#",
      "after": "<b>MAT!</b> f7'yi korumadın."
     },
     {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
      "text": "<span class=\"slog\">F7 NÖBET!</span><br>Güvenli cevaplar: <b>g6</b> ya da <b>Qe7</b>.",
      "flip": true
     }
    ],
    "exercises": [
     {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
      "moves": [
       "g6"
      ],
      "accept": [
       "Qe7",
       "Qf6"
      ],
      "q": "f7 tehlikede! Savun.",
      "hint": "Vezire piyonla saldır ya da f7'yi koru.",
      "explain": "g6 veziri kovdu. Qxf7# artık yok!"
     },
     {
      "fen": "rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2",
      "moves": [
       "Nf6"
      ],
      "accept": [
       "Nc6"
      ],
      "q": "Fil f7'ye bakıyor. Taşını çıkar, tuzağı önle.",
      "hint": "At f6 vezirin h5'e gelmesini engeller.",
      "explain": "Nf6 hem gelişme hem Qh5'i engelledi."
     },
     {
      "fen": "r1bqkbnr/pppp1p1p/2n3p1/4Q3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4",
      "moves": [
       "Nxe5"
      ],
      "accept": [],
      "q": "Vezir kendini feda etti. Al!",
      "hint": "e5'i hangi taş vurur?",
      "explain": "At vezirini aldı. Arkadaşın büyük hata yaptı."
     },
     {
      "fen": "r1bqkbnr/ppp2ppp/2np4/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4",
      "moves": [
       "Qxf7#"
      ],
      "accept": [],
      "q": "Rakip f7'yi unuttu. Mat ver!",
      "hint": "Vezir h5'ten f7'ye.",
      "explain": "Qxf7#: fil vezirini korur, şah alamaz.",
      "goal": "mate"
     },
     {
      "fen": "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
      "moves": [
       "Nf6"
      ],
      "accept": [
       "Qe7",
       "Qf6",
       "Nh6"
      ],
      "q": "Vezir f3'te, f7 hâlâ tehdit altında!",
      "hint": "f7'yi koru ya da f hattını kapat.",
      "explain": "Nf6 f hattını kapattı, tehdit bitti."
     }
    ]
   },
   {
    "id": "l4-2",
    "title": "Legal tuzağı",
    "idea": "Vezirini feda et, atlarla ve filla mat ver.",
    "slogan": "VEZİRİ FEDA ET, MAT VER",
    "intro": [
     {
      "fen": "rn1qkbnr/ppp2pp1/3p3p/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5",
      "text": "Arkadaşın Bg4 ve h6 oynadıysa vezirini <b>feda et</b>, mat ver! 🎣 Buna <b>Legal tuzağı</b> denir.",
      "arrows": [
       [
        "f3",
        "e5",
        "g"
       ]
      ]
     },
     {
      "fen": "rn1qkbnr/ppp2pp1/3p3p/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5",
      "text": "Atla e5'i alırsak fil vezirimizi yer. Sence yer mi? 🤔 Bakalım…",
      "move": "Nxe5",
      "after": "Rakip vezirimizi alacak, ama…"
     },
     {
      "fen": "rn1qkbnr/ppp2pp1/3p3p/4N3/2B1P1b1/2N5/PPPP1PPP/R1BQK2R b KQkq - 0 5",
      "text": "Rakip vezirimizi aldı. Şimdi <b>şah çekeriz</b>!",
      "move": "Bxd1",
      "after": "Vezir gitti 😱 Ama sıra bizde."
     },
     {
      "fen": "rn1qkbnr/ppp2pp1/3p3p/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6",
      "text": "Fil f7'ye gider, şaha çeker.",
      "move": "Bxf7+",
      "after": "Şah e7'ye kaçmak zorunda."
     },
     {
      "fen": "rn1q1bnr/ppp1kBp1/3p3p/4N3/4P3/2N5/PPPP1PPP/R1BbK2R w KQ - 1 7",
      "text": "Son vuruş: <b>Nd5#</b>",
      "move": "Nd5#",
      "after": "<b>MAT!</b> İki at + fil = vezir bedeli."
     },
     {
      "fen": "rn1q1bnr/ppp1kBp1/3p3p/3NN3/4P3/8/PPPP1PPP/R1BbK2R b KQ - 2 7",
      "text": "<span class=\"slog\">VEZİRİ FEDA ET, MAT VER</span><br>Rakip Bg4 + h6 oynadıysa dene!"
     }
    ],
    "exercises": [
     {
      "fen": "rn1qkbnr/ppp2pp1/3p3p/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5",
      "moves": [
       "Nxe5",
       "Bxd1",
       "Bxf7+",
       "Ke7",
       "Nd5#"
      ],
      "accept": [],
      "q": "Legal tuzağını kur: at ile e5'i al!",
      "hint": "Atla e5 piyonunu al, vezirini feda et.",
      "explain": "Nxe5, Bxd1, Bxf7+, Ke7, Nd5#: Legal matı!",
      "goal": "mate"
     },
     {
      "fen": "rn1qkbnr/ppp2pp1/7p/4p3/2B1P1b1/2N5/PPPP1PPP/R1BQK2R w KQkq - 0 6",
      "moves": [
       "Qxg4"
      ],
      "accept": [],
      "q": "Rakip piyonla aldı. Fili ye!",
      "hint": "Vezir d1'den g4'e.",
      "explain": "Vezir fili alır: bir at gitti, fil kazandık."
     },
     {
      "fen": "rn1qkbnr/ppp2pp1/3p3p/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6",
      "moves": [
       "Bxf7+",
       "Ke7",
       "Nd5#"
      ],
      "accept": [],
      "q": "Vezir gitti. Şah çek!",
      "hint": "Fil c4'ten f7'ye.",
      "explain": "Bxf7+ ve Nd5# ile mat.",
      "goal": "mate"
     },
     {
      "fen": "rn1q1bnr/ppp1kBp1/3p3p/4N3/4P3/2N5/PPPP1PPP/R1BbK2R w KQ - 1 7",
      "moves": [
       "Nd5#"
      ],
      "accept": [],
      "q": "Mat ver!",
      "hint": "At c3'ten d5'e.",
      "explain": "Nd5# şahın kaçacak karesi yok.",
      "goal": "mate"
     },
     {
      "fen": "rn1qkbnr/ppp2ppp/3p4/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R b KQkq - 3 4",
      "moves": [
       "Nf6"
      ],
      "accept": [
       "Nc6",
       "Be7"
      ],
      "q": "Sen siyahsın. Tuzağa düşme: atını çıkar.",
      "hint": "Kral kanadı atı f6'ya.",
      "explain": "Nf6 d5 karesini korur, Legal çalışmaz."
     }
    ]
   },
   {
    "id": "l4-3",
    "title": "Fried Liver",
    "idea": "f7'ye iki taşla saldır, at ile feda et.",
    "slogan": "F7'Yİ PARÇALA",
    "intro": [
     {
      "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4",
      "text": "f7 zayıf nokta! 😈 İki taş ona bakıyor: <b>Ng5</b> ve <b>Bc4</b>.",
      "arrows": [
       [
        "g5",
        "f7",
        "r"
       ],
       [
        "c4",
        "f7",
        "r"
       ]
      ]
     },
     {
      "fen": "r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6",
      "text": "Rakip d5 oynayıp Nxd5 yaptı. Tuzağa düştü! Sence ne yapıyoruz? 🤔"
     },
     {
      "fen": "r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6",
      "text": "<b>Nxf7!</b> At f7'yi alıp vezire ve kaleye saldırıyor 😮",
      "move": "Nxf7",
      "after": "Şah alırsa fil açılır…"
     },
     {
      "fen": "r1bq1b1r/ppp2kpp/2n5/3np3/2B5/8/PPPP1PPP/RNBQK2R w KQ - 0 7",
      "text": "Şah aldı. Şimdi <b>Qf3+</b> ile şahı ortaya çek.",
      "move": "Qf3+",
      "after": "Şah açıkta, at d5'te boşta. Büyük baskı!"
     },
     {
      "fen": "r1bqkb1r/ppp2ppp/5n2/n2Pp1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 1 6",
      "text": "Rakip doğru oynarsa (Na5) <b>Bb5+</b> ile işi sağlama al.",
      "move": "Bb5+",
      "after": "c6 olursa piyon alırız. Hiçbir şey kaybetmeyiz."
     },
     {
      "fen": "r1bq1b1r/ppp2kpp/2n5/3np3/2B5/5Q2/PPPP1PPP/RNB1K2R b KQ - 1 7",
      "text": "<span class=\"slog\">F7'Yİ PARÇALA</span><br>Ama Nxd5 yapmayana bu tuzak işlemez."
     }
    ],
    "exercises": [
     {
      "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      "moves": [
       "Ng5"
      ],
      "accept": [],
      "q": "f7'ye ikinci saldırganı gönder!",
      "hint": "Atı f3'ten g5'e.",
      "explain": "Ng5 ve Bc4: f7 iki taşla saldırıda."
     },
     {
      "fen": "r1bqkb1r/ppp2ppp/2n2n2/3pp1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 0 5",
      "moves": [
       "exd5"
      ],
      "accept": [],
      "q": "Piyonu al!",
      "hint": "e4 piyonu d5'i vurur.",
      "explain": "exd5: merkez piyonu aldık, tuzak kuruldu."
     },
     {
      "fen": "r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6",
      "moves": [
       "Nxf7",
       "Kxf7",
       "Qf3+"
      ],
      "accept": [],
      "q": "Tuzak çalıştı: f7'yi parçala!",
      "hint": "At g5'ten f7'ye.",
      "explain": "Nxf7 şahı çekti; Qf3+ ile baskı sürüyor."
     },
     {
      "fen": "r1bqkb1r/ppp2ppp/5n2/n2Pp1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 1 6",
      "moves": [
       "Bb5+",
       "c6",
       "dxc6"
      ],
      "accept": [],
      "q": "Rakip Na5 oynadı. Şah çek!",
      "hint": "Fil c4'ten b5'e.",
      "explain": "Bb5+ ile güvenli devam."
     },
     {
      "fen": "r1bqkb1r/ppp2ppp/2n2n2/3Pp1N1/2B5/8/PPPP1PPP/RNBQK2R b KQkq - 0 5",
      "moves": [
       "Na5"
      ],
      "accept": [
       "Nd4"
      ],
      "q": "Sen siyahsın. Nxd5 tuzak! Doğrusu?",
      "hint": "At a5'e gider, f7'yi korumaz ama kaçar.",
      "explain": "Na5 Fried Liver'dan kaçar."
     }
    ]
   }
  ],
  "quiz": [
   {
    "fen": "r1bqkbnr/1ppp1ppp/p1n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4",
    "moves": [
     "Qxf7#"
    ],
    "accept": [],
    "q": "Mat ver!",
    "hint": "Vezir f7'ye.",
    "explain": "Qxf7#.",
    "goal": "mate"
   },
   {
    "fen": "rnbqkb1r/pppp1ppp/5n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
    "moves": [
     "Nxh5"
    ],
    "accept": [],
    "q": "Vezir saldırıdayken ne yaparsın?",
    "hint": "At vezire saldırıyor.",
    "explain": "Nxh5: bedava vezir."
   },
   {
    "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4",
    "moves": [
     "d5"
    ],
    "accept": [],
    "q": "f7 tehlikede! Karşı hamle?",
    "hint": "d piyonu iki kare.",
    "explain": "d5: f7'yi korumak için saldırı."
   },
   {
    "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
    "moves": [
     "Qxf7#"
    ],
    "accept": [],
    "q": "Rakip Nf6 oynadı. Mat!",
    "hint": "Vezir f7'ye.",
    "explain": "Qxf7#: f7 korunmuyor.",
    "goal": "mate"
   },
   {
    "fen": "rn1qkbnr/ppp2ppp/3p4/4p3/2B1P1b1/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 4",
    "moves": [
     "Nc3"
    ],
    "accept": [],
    "q": "Legal tuzağını hazırla.",
    "hint": "At c3'e.",
    "explain": "Nc3: tuzak hazır."
   },
   {
    "fen": "r1bqkb1r/ppp2Npp/2n5/3np3/2B5/8/PPPP1PPP/RNBQK2R b KQkq - 0 6",
    "moves": [
     "Kxf7"
    ],
    "accept": [],
    "q": "At f7'yi aldı. Karşılık ver!",
    "hint": "Şah f7'yi alır.",
    "explain": "Kxf7: tek hamle."
   }
  ]
 }
];
