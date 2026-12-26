'use strict';

const { Client, GatewayIntentBits, Partials, EmbedBuilder, ActionRowBuilder,
        ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits,
        SlashCommandBuilder, REST, Routes, Collection } = require('discord.js');
const axios = require('axios');

// ══════════════════════════════════════════════════════════
//  CONFIG
// ══════════════════════════════════════════════════════════
const TOKEN          = process.env.DISCORD_BOT_TOKEN;
const CLIENT_ID      = '1559623681171394692';
const GUILD_ID       = '1473646400267882506';
const TICKET_CHANNEL = '1473656170597187675';
const API_URL        = 'https://krsoptim-api.onrender.com';
const ADMIN_PASS     = process.env.KRS_ADMIN_PASS || 'KRSoptim1923';
const ROLE_CUSTOMER  = '1494419820161007858';

// ── Canal IDs ──
const CH_WELCOME    = '1473646401429831702';
const CH_ANUNTURI   = '1473648290191900805';
const CH_RECENZII   = '1574334194878910495';
const CH_STATUS     = '1574335214141046795';
const CH_INFO       = '1473648388905107610';
const CH_GIVEAWAY   = '1492594545689628845';
const CH_LINKURI    = '1474068172817567785';
const CH_DOWNLOAD   = '1574335458098544780';
const CH_GHID       = '1574335598209146923';
const CH_PACKS      = '1574352106859663502';
const CH_GUIDES     = '1574394804106694656';
const CH_PREZENTARI = '1574333878250897498';
const CH_SETUP      = '1574334039714824303';
const CH_AJUTOR     = '1574334348235120671';
const CH_WIN        = '1574334416971374592';
const CH_GAMING     = '1574334470239166564';
const CH_HW         = '1574334703262236812';
const CH_INTREBARI  = '1574334805351596032';
const CH_FAQ        = '1574334900104859648';
const CH_RAPORTARE  = '1574334969914982491';
const CH_UPDATES    = '1574335549530054717';
const CH_FEEDBACK   = '1574335668006686731';
const CH_STAFF_INFO = '1474072460469997671';
const CH_CHAT       = '1474073399822258358';

// Culori embed
const COLOR_BLUE    = 0x00aaff;
const COLOR_GREEN   = 0x00cc88;
const COLOR_RED     = 0xff4455;
const COLOR_GOLD    = 0xf59e0b;
const COLOR_SILVER  = 0x94a3b8;
const COLOR_DIAMOND = 0x00aaff;

// ══════════════════════════════════════════════════════════
//  CLIENT
// ══════════════════════════════════════════════════════════
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.DirectMessages,
    ],
    partials: [Partials.Channel, Partials.Message],
});

// ══════════════════════════════════════════════════════════
//  SLASH COMMANDS
// ══════════════════════════════════════════════════════════
const commands = [
    new SlashCommandBuilder()
        .setName('verify')
        .setDescription('Verifică cheia ta de licență KRSoptim')
        .addStringOption(o => o.setName('cheie').setDescription('Cheia ta (ex: KRS-DMD-xxxx)').setRequired(true)),

    new SlashCommandBuilder()
        .setName('mykey')
        .setDescription('Afișează cheia de licență asociată contului tău Discord'),

    new SlashCommandBuilder()
        .setName('stats')
        .setDescription('Statistici live KRSoptim'),

    new SlashCommandBuilder()
        .setName('give')
        .setDescription('[ADMIN] Generează și trimite o cheie unui user')
        .addUserOption(o => o.setName('user').setDescription('Userul care primește cheia').setRequired(true))
        .addStringOption(o => o.setName('tier').setDescription('Pachetul').setRequired(true)
            .addChoices(
                { name: '🥉 Bronz', value: 'Bronz' },
                { name: '🥈 Silver', value: 'Silver' },
                { name: '💎 Diamond', value: 'Diamond' },
            )),

    new SlashCommandBuilder()
        .setName('resetpc')
        .setDescription('[ADMIN] Resetează HWID-ul unei chei')
        .addStringOption(o => o.setName('cheie').setDescription('Cheia de resetat').setRequired(true)),

    new SlashCommandBuilder()
        .setName('forceupdate')
        .setDescription('[ADMIN] Forteaza postarea unui anunt de update'),
].map(c => c.toJSON());

// Înregistrare comenzi
async function registerCommands() {
    const rest = new REST({ version: '10' }).setToken(TOKEN);
    try {
        await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: commands });
        console.log('[Bot] Comenzi slash înregistrate.');
    } catch (e) {
        console.error('[Bot] Eroare înregistrare comenzi:', e.message);
    }
}

// ══════════════════════════════════════════════════════════
//  SETUP ALL CHANNELS
// ══════════════════════════════════════════════════════════
async function sendIfEmpty(channelId, payload) {
    try {
        const ch = await client.channels.fetch(channelId).catch(() => null);
        if (!ch) return;
        const msgs = await ch.messages.fetch({ limit: 10 });
        const hasBot = msgs.some(m => m.author.id === client.user.id && m.embeds.length > 0);
        if (!hasBot) await ch.send(payload);
    } catch(e) {
        console.error(`[Bot] Eroare canal ${channelId}:`, e.message);
    }
}

async function setupAllChannels() {
    // ── TICKET PANEL ──
    await sendIfEmpty(TICKET_CHANNEL, await buildTicketPanel());

    // ── WELCOME ──
    await sendIfEmpty(CH_WELCOME, {
        embeds: [new EmbedBuilder()
            .setColor(0x00aaff)
            .setAuthor({ name: 'KRSoptim Performance Suite', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('👋 Bun venit pe serverul KRSoptim!')
            .setDescription(
                '```\n⚡ FPS MAXIM . INPUT LAG ZERO . WINDOWS OPTIMIZAT\n```\n' +
                '**KRSoptim** este cel mai avansat tool de optimizare Windows pentru gaming din România.\n\n' +
                '🎮 **CS2 . Valorant . GTA V . FiveM** și 220+ jocuri\n' +
                '⚡ **50+ optimizări** aplicate într-un singur click\n' +
                '🔒 **Licență permanentă** legată de hardware-ul tău\n' +
                '✅ **100% Safe** — nu interferăm cu anti-cheat\n\n' +
                '━━━━━━━━━━━━━━━━━━━━━━━━\n' +
                '📋 <#' + CH_INFO + '> . 📦 <#' + CH_PACKS + '> . ⬇️ <#' + CH_DOWNLOAD + '> . 🎫 <#' + TICKET_CHANNEL + '>'
            )
            .setImage('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim Performance Suite . v2.6.0 . krsoptim.rf.gd' })
            .setTimestamp()],
        components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('⬇️ Download Gratuit').setStyle(ButtonStyle.Link).setURL('https://krsoptim-api.onrender.com/download'),
            new ButtonBuilder().setLabel('🌐 Site Oficial').setStyle(ButtonStyle.Link).setURL('https://krsoptim.rf.gd'),
            new ButtonBuilder().setLabel('🎫 Cumpără Pachet').setStyle(ButtonStyle.Primary).setCustomId('ticket_buy'),
        )]
    });

    // ── INFO ──
    await sendIfEmpty(CH_INFO, {
        embeds: [new EmbedBuilder()
            .setColor(0x00aaff)
            .setAuthor({ name: 'KRSoptim — Informații', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('ℹ️ Ce este KRSoptim?')
            .setDescription(
                '```\n⚡ PERFORMANCE SUITE . GAMING EDITION . v2.6.0\n```\n' +
                'KRSoptim aplică **50+ tweaks** testate în registry, kernel și drivere pentru performanță maximă în orice joc.\n'
            )
            .addFields(
                { name: '🎯 Ce face?', value: '```GPU Priority 8 . HAGS ON . Core Parking OFF\nPower Throttling OFF . Game Booster Live\nFiveM Cache . Timer Resolution 0.5ms```', inline: false },
                { name: '🛡️ Siguranță', value: '✅ 100% safe\n✅ Fără ban anti-cheat\n✅ Reversibil cu un click', inline: true },
                { name: '♾️ Licență', value: '✅ Permanentă HWID\n✅ Supraviețuiește reinstalării\n✅ O singură plată', inline: true },
                { name: '🎮 Compatibil', value: '✅ CS2 . Valorant . GTA V\n✅ FiveM . Fortnite . Apex\n✅ 220+ jocuri total', inline: true },
                { name: '📊 Comunitate', value: '**500+** utilizatori activi . Rating **4.9★** . **50+** optimizări testate', inline: false },
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim . Făcut cu ❤️ pentru gameri din România' })
            .setTimestamp()],
        components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('⬇️ Download').setStyle(ButtonStyle.Link).setURL('https://krsoptim-api.onrender.com/download'),
            new ButtonBuilder().setLabel('🌐 Site').setStyle(ButtonStyle.Link).setURL('https://krsoptim.rf.gd'),
            new ButtonBuilder().setLabel('💬 Discord').setStyle(ButtonStyle.Link).setURL('https://discord.gg/4n3AafX5XX'),
        )]
    });

    // ── DOWNLOAD ──
    await sendIfEmpty(CH_DOWNLOAD, {
        embeds: [new EmbedBuilder()
            .setColor(0x00aaff)
            .setAuthor({ name: 'KRSoptim — Download', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('⬇️ Descarcă KRSoptim Gratuit')
            .setDescription(
                '```\n🪟 Windows 10/11  .  ⚙️ 64-bit  .  🛡️ Admin Required\n```\n' +
                'Descarcă gratuit și testează. Pachetele premium se activează după cumpărare.\n\n' +
                '**📦 Versiune:** `v2.6.0`\n' +
                '**✅ Status:** Fără viruși . Fără malware\n' +
                '**🔗 Link:** [krsoptim-api.onrender.com/download](https://krsoptim-api.onrender.com/download)'
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim . Download gratuit . Un singur EXE, fără dependențe' })
            .setTimestamp()],
        components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('⬇️ Download Acum').setStyle(ButtonStyle.Success).setURL('https://krsoptim-api.onrender.com/download'),
            new ButtonBuilder().setLabel('📖 Ghid Activare').setStyle(ButtonStyle.Secondary).setURL('https://krsoptim.rf.gd'),
            new ButtonBuilder().setLabel('🎫 Cumpără Pachet').setStyle(ButtonStyle.Primary).setCustomId('ticket_buy'),
        )]
    });

    // ── GHID APLICATIE ──
    await sendIfEmpty(CH_GHID, {
        embeds: [new EmbedBuilder()
            .setColor(0x00cc88)
            .setAuthor({ name: 'KRSoptim — Ghid Activare', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('📖 Cum activezi KRSoptim?')
            .setDescription('```\n3 pași simpli . Sub 2 minute . Fără cunoștințe tehnice\n```')
            .addFields(
                { name: '**01 . Descarcă**', value: '> Descarcă KRSoptim din <#' + CH_DOWNLOAD + '>\n> Un singur EXE, fără instalare Python', inline: false },
                { name: '**02 . Rulează ca Admin**', value: '> Click dreapta pe `KRSoptim.exe`\n> Selectează **Executați ca administrator**', inline: false },
                { name: '**03 . Introdu cheia**', value: '> Introdu cheia primită pe email sau de la admin\n> Apasă butonul pachetului tău', inline: false },
                { name: '**04 . Aplică & Restart**', value: '> Apasă **Apply** -> Așteaptă ~30 secunde\n> Dă restart la PC și simți diferența! 🚀', inline: false },
                { name: '⚠️ Probleme?', value: '> Deschide un ticket în <#' + TICKET_CHANNEL + '>\n> Răspundem în maxim 30 minute', inline: false },
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim . Suport disponibil 24/7' })
            .setTimestamp()],
        components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('⬇️ Download').setStyle(ButtonStyle.Success).setURL('https://krsoptim-api.onrender.com/download'),
            new ButtonBuilder().setLabel('🎫 Cumpără Cheie').setStyle(ButtonStyle.Primary).setCustomId('ticket_buy'),
            new ButtonBuilder().setLabel('🛠️ Support').setStyle(ButtonStyle.Secondary).setCustomId('ticket_support'),
        )]
    });

    // ── OPTIMIZATION PACKS ──
    await sendIfEmpty(CH_PACKS, {
        embeds: [
            new EmbedBuilder()
                .setColor(0xf59e0b)
                .setAuthor({ name: 'KRSoptim — Pachete', iconURL: 'https://krsoptim.rf.gd/logo.png' })
                .setTitle('🥉 BRONZ — 25 LEI')
                .setDescription('```\nSTARTER PACK . Curățare & Setări de bază\n```\n**Licență permanentă HWID . O singură plată**')
                .addFields(
                    { name: '✅ Include:', value: '```\n• Cache + Temp + Shader Cache curatat\n• FiveM Cache Cleaner\n• Windows Game Mode ON\n• HAGS ON (Hardware GPU Scheduling)\n• High Performance Power Plan\n• GameDVR + Xbox Bar OFF\n• Mouse Acceleration OFF\n```', inline: false },
                )
                .setThumbnail('https://krsoptim.rf.gd/logo.png')
                .setFooter({ text: '25 LEI . Permanent . Cumpără în #ticket' }),
            new EmbedBuilder()
                .setColor(0x94a3b8)
                .setTitle('🥈 SILVER — 50 LEI')
                .setDescription('```\nADVANCED PACK . Debloat & Energie\n```\n**Licență permanentă HWID . O singură plată**')
                .addFields(
                    { name: '✅ Include:', value: '```\n• Tot ce include BRONZ\n• Ultimate Performance Power Plan\n• Core Parking OFF (toate nucleele active)\n• CPU Boost fără limite\n• Game Bar Background Recording OFF\n• Telemetrie Windows OFF\n• RAM Standby Cache Cleanup\n```', inline: false },
                )
                .setThumbnail('https://krsoptim.rf.gd/logo.png')
                .setFooter({ text: '50 LEI . Permanent . Cumpără în #ticket' }),
            new EmbedBuilder()
                .setColor(0x00aaff)
                .setTitle('💎 DIAMOND — 100 LEI')
                .setDescription('```\n⭐ CEL MAI POPULAR . Maximum Performance\n```\n**Licență permanentă HWID . O singură plată**')
                .addFields(
                    { name: '✅ Include:', value: '```\n• Tot ce include SILVER\n• GPU Priority 8 / Scheduling High\n• Power Throttling OFF\n• Game Booster Live (detectie auto joc)\n• Timer Resolution 0.5ms\n• HIGH priority la lansare joc\n• RAM cleanup automat\n• Auto-detect 220+ jocuri\n• MPO Disable (optional)\n```', inline: false },
                )
                .setThumbnail('https://krsoptim.rf.gd/logo.png')
                .setFooter({ text: '100 LEI . Permanent . Cumpără în #ticket' }),
        ],
        components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('🛒 Cumpără Acum').setStyle(ButtonStyle.Primary).setCustomId('ticket_buy'),
            new ButtonBuilder().setLabel('🌐 Vezi pe Site').setStyle(ButtonStyle.Link).setURL('https://krsoptim.rf.gd/#pachete'),
        )]
    });

    // ── LINKURI OFICIALE ──
    await sendIfEmpty(CH_LINKURI, {
        embeds: [new EmbedBuilder()
            .setColor(0x00aaff)
            .setAuthor({ name: 'KRSoptim — Linkuri Oficiale', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('🔗 Linkuri oficiale verificate')
            .setDescription('```\n⚠️ Folosiți DOAR linkurile de mai jos. Ferit de scammeri!\n```')
            .addFields(
                { name: '🌐 Site oficial', value: '[krsoptim.rf.gd](https://krsoptim.rf.gd)', inline: true },
                { name: '⬇️ Download', value: '[Download KRSoptim](https://krsoptim-api.onrender.com/download)', inline: true },
                { name: '💬 Discord', value: '[discord.gg/4n3AafX5XX](https://discord.gg/4n3AafX5XX)', inline: true },
                { name: '🛡️ Verificat', value: '✅ 100% oficial', inline: true },
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim . Linkuri verificate și sigure' })
            .setTimestamp()],
        components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('🌐 Site Oficial').setStyle(ButtonStyle.Link).setURL('https://krsoptim.rf.gd'),
            new ButtonBuilder().setLabel('⬇️ Download').setStyle(ButtonStyle.Link).setURL('https://krsoptim-api.onrender.com/download'),
            new ButtonBuilder().setLabel('💬 Discord').setStyle(ButtonStyle.Link).setURL('https://discord.gg/4n3AafX5XX'),
        )]
    });

    // ── GUIDES ──
    await sendIfEmpty(CH_GUIDES, {
        embeds: [new EmbedBuilder()
            .setColor(0x7b2fff)
            .setAuthor({ name: 'KRSoptim — Ghiduri', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('📚 Ghiduri & Tutoriale')
            .setDescription('```\nColecție de ghiduri pentru performanță maximă\n```')
            .addFields(
                { name: '🔑 Activare licență', value: '> Ghid complet în <#' + CH_GHID + '>', inline: false },
                { name: '🎮 CS2 / Valorant', value: '> Recomandat pachetul **DIAMOND**\n> GPU Priority 8 + HAGS = FPS maxim garantat', inline: false },
                { name: '🎮 FiveM / GTA V', value: '> FiveM Cache Cleaner inclus în **BRONZ**\n> Șterge cache-ul înainte de fiecare sesiune', inline: false },
                { name: '🔄 Revert optimizări', value: '> KRSoptim -> tab **Revert** -> **Revert All**\n> Licența rămâne activă după revert', inline: false },
                { name: '🛠️ Probleme tehnice', value: '> Deschide ticket în <#' + TICKET_CHANNEL + '>\n> Răspundem în maxim 30 minute', inline: false },
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim . Ghiduri actualizate constant' })
            .setTimestamp()],
        components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('🛠️ Deschide Ticket').setStyle(ButtonStyle.Primary).setCustomId('ticket_support'),
            new ButtonBuilder().setLabel('⬇️ Download').setStyle(ButtonStyle.Link).setURL('https://krsoptim-api.onrender.com/download'),
        )]
    });

    // ── PREZENTARI ──
    await sendIfEmpty(CH_PREZENTARI, {
        embeds: [new EmbedBuilder()
            .setColor(0x7b2fff)
            .setAuthor({ name: 'KRSoptim Community', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('👋 Prezintă-te comunității!')
            .setDescription(
                '```\nBun venit in comunitatea KRSoptim!\n```\n' +
                'Spune-ne câteva lucruri despre tine:\n\n' +
                '**🎮 Jocuri favorite** — Ce joci?\n' +
                '**💻 Configuratie PC** — CPU / GPU / RAM\n' +
                '**📦 Pachet KRSoptim** — Ce pachet ai?\n' +
                '**🏆 FPS înainte/după** — Cu cât ai crescut?\n\n' +
                '*Scrie mai jos prezentarea ta!*'
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim Community' })
            .setTimestamp()]
    });

    // ── SETUP URI PC ──
    await sendIfEmpty(CH_SETUP, {
        embeds: [new EmbedBuilder()
            .setColor(0x00aaff)
            .setAuthor({ name: 'KRSoptim Community', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('🖥️ Setup-uri PC')
            .setDescription(
                '```\nArata-ne setup-ul tau!\n```\n' +
                'Posteaza o poza cu setup-ul tau si specificatiile:\n\n' +
                '**Format recomandat:**\n' +
                '```\nCPU: ...\nGPU: ...\nRAM: ...\nSSD/HDD: ...\nMonitor: ...\nFPS in jocul favorit: ...\n```'
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim Community · Setup-uri verificate' })
            .setTimestamp()]
    });

    // ── AJUTOR PC ──
    await sendIfEmpty(CH_AJUTOR, {
        embeds: [new EmbedBuilder()
            .setColor(0x00cc88)
            .setAuthor({ name: 'KRSoptim — Ajutor PC', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('🛠️ Ajutor PC General')
            .setDescription(
                '```\nAi o problema cu PC-ul? Te ajutam!\n```\n' +
                'Posteaza problema ta si comunitatea sau echipa noastra te va ajuta.\n\n' +
                '**Includa in mesaj:**\n' +
                '> Specificatiile PC-ului\n' +
                '> Ce eroare apare (screenshot daca e posibil)\n' +
                '> Ce ai incercat deja\n\n' +
                '**Probleme urgente?** Deschide ticket in <#' + TICKET_CHANNEL + '>'
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim Support · Raspundem rapid' })
            .setTimestamp()],
        components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('🎫 Deschide Ticket').setStyle(ButtonStyle.Primary).setCustomId('ticket_support'),
        )]
    });

    // ── PROBLEME WINDOWS ──
    await sendIfEmpty(CH_WIN, {
        embeds: [new EmbedBuilder()
            .setColor(0x0078d4)
            .setAuthor({ name: 'KRSoptim — Probleme Windows', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('🪟 Probleme Windows')
            .setDescription(
                '```\nProbleme cu sistemul de operare? Suntem aici!\n```\n' +
                '**Tipuri de probleme frecvente:**\n' +
                '> Blue Screen (BSOD)\n' +
                '> Windows Update esuat\n' +
                '> Drivere corupte\n' +
                '> Performanta scazuta dupa update\n' +
                '> Erori de sistem\n\n' +
                '**Posteaza problema ta cu un screenshot al erorii.**'
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim Support · Windows 10/11' })
            .setTimestamp()],
        components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('🎫 Deschide Ticket').setStyle(ButtonStyle.Primary).setCustomId('ticket_support'),
        )]
    });

    // ── PROBLEME GAMING ──
    await sendIfEmpty(CH_GAMING, {
        embeds: [new EmbedBuilder()
            .setColor(0xff6644)
            .setAuthor({ name: 'KRSoptim — Probleme Gaming', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('🎮 Probleme Gaming')
            .setDescription(
                '```\nFPS mic? Stuttering? Lag? Te ajutam!\n```\n' +
                '**Probleme frecvente:**\n' +
                '> FPS mic in CS2 / Valorant / GTA V\n' +
                '> Stuttering si frame drops\n' +
                '> Input lag mare\n' +
                '> Crash-uri in jocuri\n' +
                '> Anti-cheat errors\n\n' +
                '**Specificatiile + jocul afectat sunt obligatorii in mesaj.**'
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim · Gaming Support' })
            .setTimestamp()],
        components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('🎫 Deschide Ticket').setStyle(ButtonStyle.Primary).setCustomId('ticket_support'),
            new ButtonBuilder().setLabel('⬇️ Download KRSoptim').setStyle(ButtonStyle.Link).setURL('https://krsoptim-api.onrender.com/download'),
        )]
    });

    // ── HARDWARE HELP ──
    await sendIfEmpty(CH_HW, {
        embeds: [new EmbedBuilder()
            .setColor(0xf59e0b)
            .setAuthor({ name: 'KRSoptim — Hardware Help', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('⚙️ Hardware Help')
            .setDescription(
                '```\nIntrebari despre componente hardware\n```\n' +
                '**Poti intreba despre:**\n' +
                '> Upgrade CPU / GPU / RAM\n' +
                '> Compatibilitate componente\n' +
                '> Temperaturi si racire\n' +
                '> Overclocking\n' +
                '> Alimentatoare si cabluri\n\n' +
                '**Comunitatea te ajuta gratuit!**'
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim Community · Hardware Experts' })
            .setTimestamp()]
    });

    // ── INTREBARI PC ──
    await sendIfEmpty(CH_INTREBARI, {
        embeds: [new EmbedBuilder()
            .setColor(0x44ddff)
            .setAuthor({ name: 'KRSoptim Community', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('❓ Intrebari PC')
            .setDescription(
                '```\nOrice intrebare despre PC este binevenita!\n```\n' +
                'Nu ai gasit raspuns in alte canale? Intreaba aici!\n\n' +
                '**Reguli:**\n' +
                '> Un subiect per mesaj\n' +
                '> Fii specific in intrebare\n' +
                '> Verifica mai intai <#' + CH_FAQ + '>'
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim Community' })
            .setTimestamp()]
    });

    // ── FAQ ──
    await sendIfEmpty(CH_FAQ, {
        embeds: [new EmbedBuilder()
            .setColor(0x00aaff)
            .setAuthor({ name: 'KRSoptim — Intrebari Frecvente', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('📋 Intrebari Frecvente')
            .addFields(
                { name: '❓ Cat dureaza activarea dupa plata?', value: '> Maximum 30 minute. De obicei in cateva minute dupa contactare pe Discord.', inline: false },
                { name: '❓ Cheia mea merge pe mai multe PC-uri?', value: '> Nu. Licenta este legata de hardware-ul tau (HWID). Transfer posibil prin ticket.', inline: false },
                { name: '❓ E safe? Nu iau ban?', value: '> 100% safe. Modificam doar setari Windows, nu fisierele jocurilor.', inline: false },
                { name: '❓ Pot anula optimizarile?', value: '> Da. Functie de Revert complet in aplicatie.', inline: false },
                { name: '❓ Cum platesc?', value: '> Transfer bancar sau Revolut. Deschide ticket pentru detalii.', inline: false },
                { name: '❓ Merge pe orice PC?', value: '> Da, Windows 10/11 64-bit cu drepturi Administrator.', inline: false },
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim · Alte intrebari? Deschide ticket!' })
            .setTimestamp()],
        components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('🎫 Deschide Ticket').setStyle(ButtonStyle.Primary).setCustomId('ticket_support'),
            new ButtonBuilder().setLabel('🌐 Site Oficial').setStyle(ButtonStyle.Link).setURL('https://krsoptim.rf.gd'),
        )]
    });

    // ── RAPORTARE ERORI ──
    await sendIfEmpty(CH_RAPORTARE, {
        embeds: [new EmbedBuilder()
            .setColor(0xff4455)
            .setAuthor({ name: 'KRSoptim — Raportare Erori', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('🐛 Raportare Erori')
            .setDescription(
                '```\nAi gasit o eroare in aplicatie? Raporteaza-o!\n```\n' +
                '**Format raport:**\n' +
                '```\nTip eroare: ...\nCand apare: ...\nPasii pentru reproducere: ...\nScreenshot: (ataseaza)\nVersiune aplicatie: v2.6.0\nWindows: 10/11\n```\n' +
                '**Multumim pentru ajutor! Fiecare raport ne ajuta sa imbunatatim aplicatia.**'
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim · Bug reports' })
            .setTimestamp()],
        components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('🎫 Raporteaza prin Ticket').setStyle(ButtonStyle.Danger).setCustomId('ticket_support'),
        )]
    });

    // ── UPDATE URI ──
    await sendIfEmpty(CH_UPDATES, {
        embeds: [new EmbedBuilder()
            .setColor(0x00aaff)
            .setAuthor({ name: 'KRSoptim — Update-uri', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('🔄 Update-uri KRSoptim')
            .setDescription('```\nUltimele versiuni si noutati\n```')
            .addFields(
                { name: '📦 Versiune curenta', value: '`v2.6.0`', inline: true },
                { name: '📅 Data', value: 'Decembrie 2026', inline: true },
                { name: '✨ Noutati v2.6.0', value: '```\n+ Game Booster Live\n+ 220+ jocuri detectate\n+ FiveM Cache Cleaner\n+ Timer Resolution 0.5ms\n+ Game Bar Recording OFF\n+ RAM Cleanup automat\n```', inline: false },
                { name: '⬇️ Download', value: '[Descarca ultima versiune](https://krsoptim-api.onrender.com/download)', inline: false },
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim · Update-urile apar aici' })
            .setTimestamp()],
        components: [new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('⬇️ Download v2.6.0').setStyle(ButtonStyle.Success).setURL('https://krsoptim-api.onrender.com/download'),
        )]
    });

    // ── FEEDBACK APLICATIE ──
    await sendIfEmpty(CH_FEEDBACK, {
        embeds: [new EmbedBuilder()
            .setColor(0x7b2fff)
            .setAuthor({ name: 'KRSoptim — Feedback', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('💬 Feedback Aplicatie')
            .setDescription(
                '```\nParerea ta conteaza! Ajuta-ne sa ne imbunatatim.\n```\n' +
                '**Ce feedback acceptam:**\n' +
                '> Sugestii pentru functii noi\n' +
                '> Imbunatatiri la interfata\n' +
                '> Optimizari noi de adaugat\n' +
                '> Experiente cu aplicatia\n\n' +
                '**Cel mai bun feedback primeste acces gratuit la update-uri!**'
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim · Multumim pentru feedback!' })
            .setTimestamp()]
    });

    // ── STAFF INFO ──
    await sendIfEmpty(CH_STAFF_INFO, {
        embeds: [new EmbedBuilder()
            .setColor(0xff4455)
            .setAuthor({ name: 'KRSoptim — Staff Room', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('🔒 Staff Room — Informatii Interne')
            .setDescription('```\nAcest canal este doar pentru staff KRSoptim\n```')
            .addFields(
                { name: '🌐 Admin Panel', value: '[krsoptim.rf.gd/admin.html](https://krsoptim.rf.gd/admin.html)', inline: false },
                { name: '🔑 API Server', value: '[krsoptim-api.onrender.com](https://krsoptim-api.onrender.com)', inline: false },
                { name: '⚙️ Comenzi admin bot', value: '`/give @user tier` — Genereaza cheie\n`/resetpc cheie` — Reseteaza HWID\n`/panel` — Retrimite panoul ticket', inline: false },
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim Staff · Confidential' })
            .setTimestamp()]
    });

    // ── CHAT ──
    await sendIfEmpty(CH_CHAT, {
        embeds: [new EmbedBuilder()
            .setColor(0x00cc88)
            .setAuthor({ name: 'KRSoptim Community', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle('💬 Chat General')
            .setDescription(
                '```\nBun venit in chat-ul comunitatii KRSoptim!\n```\n' +
                '**Reguli chat:**\n' +
                '> Fii respectuos cu toti membrii\n' +
                '> Fara spam sau mesaje repetitive\n' +
                '> Fara reclame sau link-uri nesolicitate\n' +
                '> Distreaza-te si ajuta-i pe ceilalti!\n\n' +
                '**Comenzi utile:**\n' +
                '> `/verify <cheie>` — Verifica licenta\n' +
                '> `/mykey` — Afiseaza cheia ta\n' +
                '> `/stats` — Statistici KRSoptim'
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim Community · Distreaza-te!' })
            .setTimestamp()]
    });
    try {
        const ch = await client.channels.fetch(CH_STATUS).catch(() => null);
        if (ch) {
            const msgs = await ch.messages.fetch({ limit: 5 });
            const existing = msgs.find(m => m.author.id === client.user.id && m.embeds.length > 0);
            const { data } = await axios.get(`${API_URL}/api/health`).catch(() => ({ data: null }));
            const online = data?.ok === true;
            const statusEmbed = new EmbedBuilder()
                .setColor(online ? 0x00cc88 : 0xff4455)
                .setTitle(online ? '🟢 Toate sistemele funcționează' : '🔴 Server offline')
                .addFields(
                    { name: '🌐 API Server', value: online ? '✅ Online' : '❌ Offline', inline: true },
                    { name: '💾 MongoDB', value: online ? '✅ Conectat' : '❌ Deconectat', inline: true },
                    { name: '🤖 Discord Bot', value: '✅ Online', inline: true },
                    { name: '🌍 Site', value: '[krsoptim.rf.gd](https://krsoptim.rf.gd)', inline: true },
                )
                .setFooter({ text: `Ultima verificare` })
                .setTimestamp();
            if (existing) await existing.edit({ embeds: [statusEmbed] });
            else await ch.send({ embeds: [statusEmbed] });
        }
    } catch(e) {}

    console.log('[Bot] Toate canalele configurate.');
}

// ── Auto-check versiune noua la fiecare ora ──
let _lastKnownVersion = null;
async function checkForNewVersion() {
    try {
        const { data } = await axios.get(`${API_URL}/api/version`).catch(() => ({ data: null }));
        if (!data?.version) return;
        const ver = data.version;
        if (_lastKnownVersion === null) { _lastKnownVersion = ver; return; }
        if (ver === _lastKnownVersion) return;
        // Versiune noua detectata!
        _lastKnownVersion = ver;
        const ch = await client.channels.fetch(CH_UPDATES).catch(() => null);
        if (!ch) return;
        const embed = new EmbedBuilder()
            .setColor(0x00aaff)
            .setAuthor({ name: 'KRSoptim — Update Nou!', iconURL: 'https://krsoptim.rf.gd/logo.png' })
            .setTitle(`🚀 KRSoptim ${ver} este disponibil!`)
            .setDescription(
                '```\n⬇️ VERSIUNE NOUA DISPONIBILA — UPDATEAZA ACUM!\n```\n' +
                `**Noutati:**\n${data.changelog || 'Vezi site-ul pentru detalii.'}`
            )
            .addFields(
                { name: '📦 Versiune', value: `\`${ver}\``, inline: true },
                { name: '⬇️ Download', value: '[Descarca acum](https://krsoptim-api.onrender.com/download)', inline: true },
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim · Apasa butonul dupa ce ai instalat!' })
            .setTimestamp();
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('⬇️ Download').setStyle(ButtonStyle.Link).setURL('https://krsoptim-api.onrender.com/download'),
            new ButtonBuilder().setCustomId(`installed_${ver}`).setLabel('✅ Am instalat!').setStyle(ButtonStyle.Success),
        );
        await ch.send({ content: '@everyone', embeds: [embed], components: [row] });
        console.log(`[Bot] Versiune noua postata: ${ver}`);
    } catch(e) {
        console.error('[Bot] Eroare check versiune:', e.message);
    }
}
setInterval(checkForNewVersion, 60 * 60 * 1000); // la fiecare ora
setInterval(async () => {
    try {
        const ch = await client.channels.fetch(CH_STATUS).catch(() => null);
        if (!ch) return;
        const msgs = await ch.messages.fetch({ limit: 5 });
        const existing = msgs.find(m => m.author.id === client.user.id && m.embeds.length > 0);
        if (!existing) return;
        const { data } = await axios.get(`${API_URL}/api/health`).catch(() => ({ data: null }));
        const online = data?.ok === true;
        const statusEmbed = new EmbedBuilder()
            .setColor(online ? 0x00cc88 : 0xff4455)
            .setTitle(online ? '🟢 Toate sistemele funcționează' : '🔴 Server offline')
            .addFields(
                { name: '🌐 API Server', value: online ? '✅ Online' : '❌ Offline', inline: true },
                { name: '💾 MongoDB', value: online ? '✅ Conectat' : '❌ Deconectat', inline: true },
                { name: '🤖 Discord Bot', value: '✅ Online', inline: true },
                { name: '🌍 Site', value: '[krsoptim.rf.gd](https://krsoptim.rf.gd)', inline: true },
            )
            .setFooter({ text: 'Ultima verificare' })
            .setTimestamp();
        await existing.edit({ embeds: [statusEmbed] });
    } catch(_) {}
}, 5 * 60 * 1000);

// ── Welcome message la join ──
client.on('guildMemberAdd', async member => {
    try {
        const ch = await client.channels.fetch(CH_WELCOME).catch(() => null);
        if (!ch) return;
        const embed = new EmbedBuilder()
            .setColor(0x00aaff)
            .setTitle(`👋 Bun venit, ${member.user.username}!`)
            .setDescription(
                `Salut <@${member.id}>! Bun venit pe serverul **KRSoptim**! 🎮\n\n` +
                `> Suntem o comunitate de gameri care vrea FPS maxim și input lag zero.\n\n` +
                `**Ce să faci acum:**\n` +
                `📦 Vezi pachetele în <#${CH_PACKS}>\n` +
                `⬇️ Descarcă aplicația din <#${CH_DOWNLOAD}>\n` +
                `🎫 Cumpără sau cere ajutor în <#${TICKET_CHANNEL}>`
            )
            .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: `KRSoptim . Membru #${member.guild.memberCount}` })
            .setTimestamp();
        await ch.send({ content: `<@${member.id}>`, embeds: [embed] });
    } catch(_) {}
});

// ── Recenzii noi la fiecare 10 minute ──
let lastReviewId = null;
setInterval(async () => {
    try {
        const ch = await client.channels.fetch(CH_RECENZII).catch(() => null);
        if (!ch) return;
        const { data } = await axios.get(`${API_URL}/api/reviews`).catch(() => ({ data: [] }));
        if (!data.length) return;
        const latest = data[0];
        if (latest.id === lastReviewId) return;
        lastReviewId = latest.id;
        const tierColors = { BRONZ: 0xf59e0b, SILVER: 0x94a3b8, DIAMOND: 0x00aaff };
        const tierEmoji = { BRONZ: '🥉', SILVER: '🥈', DIAMOND: '💎' };
        const stars = '⭐'.repeat(latest.rating || 0) + '☆'.repeat(5 - (latest.rating || 0));
        const pkg = (latest.pachet || '').toUpperCase();
        const embed = new EmbedBuilder()
            .setColor(tierColors[pkg] || 0x00aaff)
            .setTitle(`${tierEmoji[pkg] || '🎮'} Recenzie nouă — ${pkg}`)
            .setDescription(`> ${latest.descriere || 'Fără descriere'}`)
            .addFields(
                { name: '👤 User', value: latest.user || 'Anonim', inline: true },
                { name: '⭐ Rating', value: stars, inline: true },
                { name: '📦 Pachet', value: latest.pachet || '—', inline: true },
            )
            .setFooter({ text: 'KRSoptim . Recenzie reală din aplicație' })
            .setTimestamp(new Date(latest.data || Date.now()));
        await ch.send({ embeds: [embed] });
    } catch(_) {}
}, 10 * 60 * 1000);

async function buildTicketPanel() {
    const embed = new EmbedBuilder()
        .setColor(COLOR_BLUE)
        .setTitle('🎮 KRSoptim — Support & Cumpărare')
        .setDescription(
            '**Bun venit pe serverul KRSoptim!**\n\n' +
            'Alege una din opțiunile de mai jos pentru a deschide un ticket:\n\n' +
            '🛒 **Cumpărare** — Vrei să achiziționezi un pachet?\n' +
            '> Deschide un ticket și te ghidăm prin proces.\n\n' +
            '🛠 **Support** — Ai o problemă tehnică?\n' +
            '> Deschide un ticket și echipa noastră te ajută.\n\n' +
            '━━━━━━━━━━━━━━━━━━━━━━━━\n' +
            '**Pachete disponibile:**\n' +
            '🥉 **BRONZ** — 25 LEI . Curățare + Setări de bază\n' +
            '🥈 **SILVER** — 50 LEI . Debloat + Energie\n' +
            '💎 **DIAMOND** — 100 LEI . Game Booster Live'
        )
        .setThumbnail('https://krsoptim.rf.gd/logo.png')
        .setFooter({ text: 'KRSoptim Performance Suite . v2.6.0' })
        .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('ticket_buy').setLabel('🛒 Cumpărare').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('ticket_support').setLabel('🛠 Support').setStyle(ButtonStyle.Secondary),
    );
    return { embeds: [embed], components: [row] };
}

// ══════════════════════════════════════════════════════════
//  HELPER: creează canal privat de ticket
// ══════════════════════════════════════════════════════════
async function createTicketChannel(guild, user, type) {
    const typeName = type === 'buy' ? 'cumparare' : 'support';
    const emoji    = type === 'buy' ? '🛒' : '🛠';
    const name     = `${typeName}-${user.username}`.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 32);

    // Verifică dacă exista deja un ticket deschis
    const existing = guild.channels.cache.find(c => c.name === name);
    if (existing) return { channel: existing, existed: true };

    // Găsește categoria sau creează
    let category = guild.channels.cache.find(c => c.name === '🎫 Tickete' && c.type === ChannelType.GuildCategory);
    if (!category) {
        category = await guild.channels.create({
            name: '🎫 Tickete',
            type: ChannelType.GuildCategory,
        });
    }

    // Creează canalul privat
    const channel = await guild.channels.create({
        name,
        type: ChannelType.GuildText,
        parent: category.id,
        permissionOverwrites: [
            { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
            { id: user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
        ],
    });

    return { channel, existed: false };
}

// ══════════════════════════════════════════════════════════
//  EVENTS
// ══════════════════════════════════════════════════════════
client.once('ready', async () => {
    console.log(`[Bot] Online ca ${client.user.tag}`);
    client.user.setActivity('KRSoptim . /verify', { type: 3 });
    await registerCommands();

    // Trimite embedurile în toate canalele
    await setupAllChannels();
});

// ── Slash Commands ──
client.on('interactionCreate', async interaction => {
    if (interaction.isButton()) {
        await handleButton(interaction);
        return;
    }
    if (!interaction.isChatInputCommand()) return;

    const { commandName } = interaction;
    await interaction.deferReply({ ephemeral: true });

    // ── /verify ──
    if (commandName === 'verify') {
        const cheie = interaction.options.getString('cheie').trim().toUpperCase();
        try {
            const { data } = await axios.get(`${API_URL}/api/admin/licenses`, {
                headers: { 'x-admin-pass': ADMIN_PASS }
            });
            const lic = data.licenses?.[cheie];
            if (!lic) {
                return interaction.editReply({ embeds: [
                    new EmbedBuilder().setColor(COLOR_RED)
                        .setTitle('❌ Cheie invalidă')
                        .setDescription(`Cheia \`${cheie}\` nu există în sistem.\nContactează un admin pe Discord.`)
                ]});
            }
            if (lic.blocked) {
                return interaction.editReply({ embeds: [
                    new EmbedBuilder().setColor(COLOR_RED)
                        .setTitle('🔒 Cheie blocată')
                        .setDescription('Această cheie a fost blocată. Contactează un admin.')
                ]});
            }

            const tierColors = { Bronz: COLOR_GOLD, Silver: COLOR_SILVER, Diamond: COLOR_DIAMOND };
            const tierEmoji  = { Bronz: '🥉', Silver: '🥈', Diamond: '💎' };
            const color = tierColors[lic.pachet] || COLOR_BLUE;
            const emoji = tierEmoji[lic.pachet] || '🔑';

            // Dă rol Customer
            try {
                const member = await interaction.guild.members.fetch(interaction.user.id);
                const role = interaction.guild.roles.cache.get(ROLE_CUSTOMER);
                if (role && !member.roles.cache.has(ROLE_CUSTOMER)) {
                    await member.roles.add(role);
                }
            } catch(_) {}

            return interaction.editReply({ embeds: [
                new EmbedBuilder().setColor(color)
                    .setTitle(`${emoji} Cheie validă — ${lic.pachet.toUpperCase()}`)
                    .addFields(
                        { name: '🔑 Cheie', value: `\`${cheie}\``, inline: true },
                        { name: '📦 Pachet', value: lic.pachet, inline: true },
                        { name: '♾ Valabilitate', value: lic.lifetime ? 'Permanent' : (lic.expires || '—'), inline: true },
                        { name: '🖥 HWID', value: lic.hwid_bound ? '✅ Activat' : '⏳ Neactivat', inline: true },
                        { name: '👤 Discord', value: lic.discord_tag || '—', inline: true },
                    )
                    .setFooter({ text: 'KRSoptim . Licență verificată' })
                    .setTimestamp()
            ]});

        } catch (e) {
            return interaction.editReply({ content: `❌ Eroare: ${e.message}` });
        }
    }

    // ── /mykey ──
    if (commandName === 'mykey') {
        const username = interaction.user.username;
        const id = interaction.user.id;
        try {
            const { data } = await axios.get(`${API_URL}/api/user/license?discord_id=${id}&username=${username}`);
            if (!data.ok) {
                return interaction.editReply({ embeds: [
                    new EmbedBuilder().setColor(COLOR_RED)
                        .setTitle('❌ Nicio licență găsită')
                        .setDescription('Nu ai nicio licență asociată contului tău Discord.\nCumpără un pachet sau contactează un admin.')
                ]});
            }
            const tierEmoji = { Bronz: '🥉', Silver: '🥈', Diamond: '💎' };
            const tierColors = { Bronz: COLOR_GOLD, Silver: COLOR_SILVER, Diamond: COLOR_DIAMOND };
            return interaction.editReply({ embeds: [
                new EmbedBuilder()
                    .setColor(tierColors[data.pachet] || COLOR_BLUE)
                    .setTitle(`${tierEmoji[data.pachet] || '🔑'} Cheia ta KRSoptim`)
                    .addFields(
                        { name: '🔑 Cheie', value: `\`${data.key}\``, inline: false },
                        { name: '📦 Pachet', value: data.pachet, inline: true },
                        { name: '♾ Valabilitate', value: 'Permanent', inline: true },
                    )
                    .setFooter({ text: 'Nu partaja cheia cu nimeni!' })
            ]});
        } catch (e) {
            return interaction.editReply({ content: `❌ Eroare: ${e.message}` });
        }
    }

    // ── /stats ──
    if (commandName === 'stats') {
        try {
            const { data } = await axios.get(`${API_URL}/api/stats`);
            const { data: ver } = await axios.get(`${API_URL}/api/version`);
            return interaction.editReply({ embeds: [
                new EmbedBuilder().setColor(COLOR_BLUE)
                    .setTitle('📊 Statistici KRSoptim')
                    .addFields(
                        { name: '⭐ Rating mediu', value: `${data.average}/5`, inline: true },
                        { name: '📝 Recenzii', value: `${data.total}`, inline: true },
                        { name: '🚀 Versiune', value: ver.version || '2.6.0', inline: true },
                        { name: '🥉 Bronz', value: `${data.by_package?.BRONZ || 0}`, inline: true },
                        { name: '🥈 Silver', value: `${data.by_package?.SILVER || 0}`, inline: true },
                        { name: '💎 Diamond', value: `${data.by_package?.DIAMOND || 0}`, inline: true },
                    )
                    .setFooter({ text: 'KRSoptim . Live Stats' })
                    .setTimestamp()
            ]});
        } catch (e) {
            return interaction.editReply({ content: `❌ Eroare server: ${e.message}` });
        }
    }

    // ── /give (ADMIN) ──
    if (commandName === 'give') {
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.editReply({ content: '❌ Doar adminii pot folosi această comandă.' });
        }
        const targetUser = interaction.options.getUser('user');
        const tier = interaction.options.getString('tier');
        try {
            const { data } = await axios.post(`${API_URL}/api/admin/generate`, {
                tier, duration: 'lifetime',
                discord_tag: targetUser.username,
                discord_id: targetUser.id,
            }, { headers: { 'x-admin-pass': ADMIN_PASS } });

            if (!data.success) return interaction.editReply({ content: `❌ ${data.error}` });

            // Trimite cheia în DM
            try {
                const tierEmoji = { Bronz: '🥉', Silver: '🥈', Diamond: '💎' };
                await targetUser.send({ embeds: [
                    new EmbedBuilder().setColor(COLOR_BLUE)
                        .setTitle(`${tierEmoji[tier]} Cheia ta KRSoptim ${tier}`)
                        .setDescription(`Cheia ta de licență este:\n\`\`\`${data.key}\`\`\``)
                        .addFields(
                            { name: '📦 Pachet', value: tier, inline: true },
                            { name: '♾ Valabilitate', value: 'Permanent', inline: true },
                        )
                        .addFields({ name: '📥 Download', value: '[krsoptim.rf.gd](https://krsoptim.rf.gd)' })
                        .setFooter({ text: 'Nu partaja cheia cu nimeni!' })
                ]});
            } catch(_) {}

            return interaction.editReply({ embeds: [
                new EmbedBuilder().setColor(COLOR_GREEN)
                    .setTitle('✅ Cheie generată și trimisă')
                    .addFields(
                        { name: 'User', value: `${targetUser.tag}`, inline: true },
                        { name: 'Cheie', value: `\`${data.key}\``, inline: false },
                        { name: 'Pachet', value: tier, inline: true },
                    )
            ]});
        } catch (e) {
            return interaction.editReply({ content: `❌ Eroare: ${e.message}` });
        }
    }

    // ── /resetpc (ADMIN) ──
    if (commandName === 'resetpc') {
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.editReply({ content: '❌ Doar adminii pot folosi această comandă.' });
        }
        const cheie = interaction.options.getString('cheie').trim().toUpperCase();
        try {
            const { data } = await axios.post(`${API_URL}/api/admin/reset-hwid`,
                { key: cheie },
                { headers: { 'x-admin-pass': ADMIN_PASS } }
            );
            if (!data.success) return interaction.editReply({ content: `❌ ${data.error}` });
            return interaction.editReply({ embeds: [
                new EmbedBuilder().setColor(COLOR_GREEN)
                    .setTitle('✅ HWID resetat')
                    .setDescription(`Cheia \`${cheie}\` poate fi activată pe un PC nou.`)
            ]});
        } catch (e) {
            return interaction.editReply({ content: `❌ Eroare: ${e.message}` });
        }
    }

    // ── /forceupdate (ADMIN) ──
    if (commandName === 'forceupdate') {
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.editReply({ content: '❌ Doar adminii pot folosi această comandă.' });
        }
        try {
            const { data } = await axios.get(`${API_URL}/api/version`);
            const ver = data.version || '2.6.0';
            _lastKnownVersion = null; // reset ca sa forteze postarea
            const ch = await client.channels.fetch(CH_UPDATES).catch(() => null);
            if (!ch) return interaction.editReply({ content: '❌ Canal update negăsit.' });
            const embed = new EmbedBuilder()
                .setColor(0x00aaff)
                .setAuthor({ name: 'KRSoptim — Update Nou!', iconURL: 'https://krsoptim.rf.gd/logo.png' })
                .setTitle(`🚀 KRSoptim ${ver} este disponibil!`)
                .setDescription(
                    '```\n⬇️ VERSIUNE NOUA DISPONIBILA — UPDATEAZA ACUM!\n```\n' +
                    `**Noutati:**\n${data.changelog || 'Versiune noua disponibila.'}`
                )
                .addFields(
                    { name: '📦 Versiune', value: `\`${ver}\``, inline: true },
                    { name: '⬇️ Download', value: '[Descarca acum](https://krsoptim-api.onrender.com/download)', inline: true },
                )
                .setThumbnail('https://krsoptim.rf.gd/logo.png')
                .setFooter({ text: 'KRSoptim · Apasa butonul dupa ce ai instalat!' })
                .setTimestamp();
            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setLabel('⬇️ Download').setStyle(ButtonStyle.Link).setURL('https://krsoptim-api.onrender.com/download'),
                new ButtonBuilder().setCustomId(`installed_${ver}`).setLabel('✅ Am instalat!').setStyle(ButtonStyle.Success),
            );
            await ch.send({ content: '@everyone', embeds: [embed], components: [row] });
            _lastKnownVersion = ver;
            return interaction.editReply({ content: `✅ Anunț update v${ver} postat în #update-uri!` });
        } catch(e) {
            return interaction.editReply({ content: `❌ Eroare: ${e.message}` });
        }
    }
    if (commandName === 'panel') {
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.editReply({ content: '❌ Doar adminii pot folosi această comandă.' });
        }
        const ch = await client.channels.fetch(TICKET_CHANNEL).catch(() => null);
        if (!ch) return interaction.editReply({ content: '❌ Canal ticket negăsit.' });
        await ch.send(await buildTicketPanel());
        return interaction.editReply({ content: '✅ Panou trimis!' });
    }
});

// ── Button interactions (tickete) ──
async function handleButton(interaction) {
    const { customId, guild, user } = interaction;

    if (customId === 'ticket_buy' || customId === 'ticket_support') {
        await interaction.deferReply({ ephemeral: true });
        const type = customId === 'ticket_buy' ? 'buy' : 'support';
        const { channel, existed } = await createTicketChannel(guild, user, type);

        if (existed) {
            return interaction.editReply({ content: `📌 Ai deja un ticket deschis: ${channel}` });
        }

        // Mesaj în canalul de ticket
        const isBuy = type === 'buy';
        const embed = new EmbedBuilder()
            .setColor(isBuy ? COLOR_BLUE : COLOR_GREEN)
            .setTitle(isBuy ? '🛒 Ticket Cumpărare' : '🛠 Ticket Support')
            .setDescription(
                isBuy
                    ? `Bună ${user}! 👋\n\nTe-ai alăturat procesului de cumpărare KRSoptim.\n\n**Pachete disponibile:**\n🥉 **BRONZ** — 25 LEI\n🥈 **SILVER** — 50 LEI\n💎 **DIAMOND** — 100 LEI\n\nUn admin va prelua în curând. Spune-ne ce pachet te interesează!`
                    : `Bună ${user}! 👋\n\nAi deschis un ticket de support.\n\nDescrie problema ta cât mai detaliat și un admin va prelua în curând.\n\n> Include versiunea Windows, configurația PC și ce eroare apare.`
            )
            .setFooter({ text: 'KRSoptim Support . Răspundem în maxim 30 minute' })
            .setTimestamp();

        const closeRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('ticket_close')
                .setLabel('🔒 Închide Ticket')
                .setStyle(ButtonStyle.Danger),
        );

        await channel.send({ content: `${user} | <@&${ROLE_CUSTOMER}>`, embeds: [embed], components: [closeRow] });
        return interaction.editReply({ content: `✅ Ticket creat: ${channel}` });
    }

    if (customId === 'ticket_close') {
        await interaction.reply({ content: '🔒 Ticket închis. Canalul se șterge în 5 secunde...', ephemeral: false });
        setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    }

    // ── Buton "Am instalat" versiune noua ──
    if (customId.startsWith('installed_')) {
        const ver = customId.replace('installed_', '');
        await interaction.reply({ 
            content: `✅ **${interaction.user.username}** a instalat **KRSoptim ${ver}**! 🎉`, 
            ephemeral: false 
        });
    }
}

// ══════════════════════════════════════════════════════════
//  START
// ══════════════════════════════════════════════════════════
if (!TOKEN) {
    console.error('[Bot] DISCORD_BOT_TOKEN lipsă!');
    process.exit(1);
}
client.login(TOKEN);
