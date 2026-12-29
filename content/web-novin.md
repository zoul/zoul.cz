---
title: Jak děláme noviny
image: https://i.ohlasy.info/i/9a7da225.jpeg
description: Technické úvahy nad webem našich novin, zejména jeho stěhováním na evropskou infrastrukturu
---

# Jak děláme noviny

Provozujeme už od roku 2015 [web našich regionálních novin](https://ohlasy.info). Chci se trochu pozastavit nad jeho technickou stránkou, zejména nad nedávným stěhováním na evropskou infrastrukturu – s drzým předpokladem, že by to někoho mohlo zajímat.

Už [od začátku](https://github.com/Ohlasy/ohlasy/commit/d5619617d87aad6205fbb0030b0442cb20f85c33) jde převážně o statický web, o generování HTML se staral nejdřív [Jekyll](https://jekyllrb.com) a následně [Next.js](https://nextjs.org). Fotky máme uložené bokem, protože jsou dohromady hodně velké a ukládat je do repozitáře by bylo hodně nepraktické.

Web je celkově hodně dřevní, lo-fi. Nemáme žádný redakční systém, články jsou uložené přímo v repozitáři v Markdownu. Zčásti to odráží realitu miniaturní organizace bez většího technického zázemí, zčásti to byla vědomá preference, která se nám za ty roky vlastně docela vyplatila. Máme s webem minimum problémů a všech 2000+ článků, co jsme zatím kdy vydali, se stále zobrazuje a funguje správně. Zní to banálně, ale čím déle jsem v oboru, tím větší zázrak v tom vidím 🙈

# Thank you, Next

Zhruba před pěti lety jsem web přepsal z Jekylla do Next.js, protože jsme čistě statický web už přece jen přerostli. Na všechno jsme sice měli nějaký hack, archiv textů jsme například zobrazovali aplikací v [Elmu](https://elm-lang.org) a seznam nejčtenějších textů jsme jednu dobu načítali externím skriptem v Haskellu :), ale už to přestávalo působit rozumně a zdálo se mi atraktivní pokrýt to všechno jedním soudržným řešením.

Pro hosting jsem tehdy zvolil službu Zeit, dnes [Vercel](https://vercel.com/). Na kombinaci Next/Vercel se mi moc líbila jednoduchá a integrovaná „developer experience“ (DX). Bylo velmi příjemné mít klientskou i serverovou část webu na jednom místě a v jednom jazyce s tím, že Vercel si je při nasazení automaticky rozmotá, statickou část webu vygeneruje a uloží na CDN, a dynamické endpointy nasadí jako serverless funkce do AWS.

Zároveň pro nás vždycky bylo extrémně praktické nemuset udržovat server. Na statickém webu se příliš nemá co rozbít, což je v miniaturním týmu velká úleva. Výpadků jsme za ty roky měli naprosté minimum – pamatuju v podstatě pouze jediný větší, kdy ale stejně lehla velká část AWS (takže všichni). Velkou výhodou CDN je též bezproblémové škálování, redundance a minimální latence. [Nemáme sice vysokou návštěvnost](https://plausible.io/ohlasy.info?period=all), ale občas nějaká vlnka přijde a je příjemné nemuset nad tímhle aspektem provozu přemýšlet.

Během těch pěti let se ale, jak už to tak bývá, Next.js výrazně zkomplikoval a Vercel zrovna tak. Zhruba s nástupem Trumpovy americké administrativy se navíc v plném světle ukázala odvrácená tvář amerického technologického sektoru, na kterém je Evropa masivně závislá. V novinách technofašizmu moc nefandíme, takže jsme začali postupně plánovat odchod z americké infrastruktury do Evropy.

# Cesta tam a zase zpátky

Hodnota a zároveň problém služeb jako Vercel je samozřejmě v tom, že vám nabízí stavební bloky, které vám můžou výrazně usnadnit práci, ale zároveň nejsou přenositelné jinam, takže čím víc jich používáte, tím víc jste na konkrétní službě závislí (_vendor lock-in_).

To nemusí být v principu špatně, vendor lock-in může být úplně legitimní kompromis. Je to v podstatě forma úvěru: dneska něco dostanete (jednodušší kód, lepší DX, lepší UX, nižší náklady, menší vstupní investice, …), ale časem to budete muset zaplatit. Korporace je dobrý sluha, ale zlý pán, a přivázat svůj projekt hodně natěsno k libovolné korporaci není dlouhodobě moudré.

V našem případě migrace z Vercelu vyžadovala nějak vyřešit zejména CDN, provoz dynamických endpointů a obrázkovou pipeline.

Nejjednodušší byla ta CDN, kterou používáme například pro distribuci fotek, příloh nebo podcastů. (V úplných začátcích jsme fotky strkali na [imgur](https://imgur.com), které dovolovalo hotlinking 😅, ale už tato krátká zmínka je pro mě zdrojem velikých rozpaků, tak pojďme raději dál.) Pro uložení dat jsme původně používali AWS S3 a před ní CDN od Vercelu, tedy vlastně převlečený CloudFront.

Obrovskou výhodou S3 je, že se z původně soukromé služby stal obecně uznávaný protokol, kterým dnes mluví řada jiných služeb. My jsme zkusili [Hetzner Object Storage](https://www.hetzner.com/storage/object-storage/), který je právě s S3 kompatibilní, takže přechod byl ultra jednoduchý. Nejsem z té služby nadšený, výpadků je víc, než na kolik jsem byl zvyklý u AWS, ale je to v Evropě a vlastně nám to stačí.

Nejdřív jsme Object Storage používali pro distribuci dat přímo, ale nedoporučuje se to, protože parametry služby na to nejsou stavěné. Proto jsme před Object Storage postavili ještě CDN od [Bunny](https://bunny.net), které logicky nabízí nižší latenci a podobně.

Bunny se mně moc líbilo, je to docela jednoduchá a přehledná evropská služba, takže jsme s nimi následně pokračovali i při migraci obrázkové pipeline. Posílat dneska klientům obrázky je totiž netriviální podnik – rozlišení klientů se masivně liší, stejně jako podpora modernějších formátů (AVIF, WebP, JPEG XL, …), takže nejrozumnější je ukládat zdroje ve vysokém rozlišení a klientům je nabízet skrz službu, která jim vygeneruje rozlišení i formát podle potřeby (a výsledek kešuje).

Bunny nabízí optimalizaci obrázků jako [hotovou službu](https://bunny.net/optimizer/), ale tohle je přesně ten moment, kdy bychom zase začali být moc blízko konkrétnímu poskytovateli služeb. Proto jsem radši zkusil open source službu [imgproxy](https://imgproxy.net). Kdysi už jsme ji hostovali na vlastním serveru, ale tentokrát jsem ji zkusil spustit přes Docker pomocí [Bunny Magic Containers](https://bunny.net/magic-containers/). Zatím to vypadá jako pěkný kompromis – nemusíme si ji provozovat úplně sami, například na vlastním serveru, ale zároveň se dá dockerizovaná služba v případě potřeby snadno přenést k jinému poskytovateli služeb.

Poslední věcí, která nám bránila v odchodu od Vercelu, byly dynamické endpointy. Na Nextu jsem vždycky moc oceňoval možnost mít frontend i backend blízko vedle sebe, ale nakonec jsem to udělal tak, že jsem backend oddělil do samostatného projektu v [Hono](https://hono.dev), který se nasazuje opět pomocí Dockeru do Bunny Magic Containers. Je to trošku horší DX než Next na Vercelu, ale provozujeme si to sami a zase se obejdeme bez údržby serveru.

Backend i frontend jsem následně sloučil do [jednoho monorepa](https://github.com/Ohlasy/ohlasy), ze kterého se jednotlivé kusy nasazují podle potřeby. Frontend zatím ještě do Vercelu, backend do Bunny Magic Containers. Po sloučení do jednoho repa se DX zase významně zlepšilo – klient například volá server skrz typovaného Hono klienta, takže když změním backend, případné chyby v typech okamžitě vyskočí v editoru na frontendu.

Po migraci zmíněných hlavních služeb už jde frontend přeložit do podoby čistě statického webu, tedy hromádky HTML souborů a souvisejících zdrojů (styly, JavaScript a podobně). Ty se pak dají hostovat opět pomocí Bunny, konkrétně pomocí [Bunny Sites](https://bunny.net/docs/storage/static-site-hosting/index), což je jednoduchá vrstva abstrakce nad úložištěm a CDN. Po každém commitu tedy Next sestaví statickou verzi webu a pomocí Bunny Sites ji nahrajeme na CDN. Pro obrázky si web sahá do obrázkové pipeline a dynamické věci jako třeba objednávky v e-shopu vyřizuje přes backend v Bunny Magic Containers.

# Dává to smysl?

Výsledný web má výborné UX, je hodně rychlý a v rámcích možností malý. Běžný článek přenese se studenou keší zhruba 500 KB, z toho velkou část zaberou fonty a hlavní fotka.

Druhá klíčová otázka samozřejmě je, jestli je složitost výsledného řešení adekvátní zadání, tedy převážně statickému webu s pár stovkami článků. Tady si upřímně nejsem jistý. Určitě by to mohlo být jednodušší, ale je otázka, s jakými kompromisy například v dostupnosti, údržbě, UX, přenositelnosti a podobně. Jednoduchost je zásadní kvalita, ale není jediná. Určitě bych se rád výhledově zbavil přinejmenším Nextu, který nám už v tuhle chvíli víc překáží než pomáhá.
