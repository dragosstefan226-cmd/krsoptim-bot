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
const CH_WELCOME  = '1473646401429831702';
const CH_ANUNTURI = '1473648290191900805';
const CH_RECENZII = '1574334194878910495';
const CH_STATUS   = '1574335214141046795';
const CH_INFO     = '1473648388905107610';
const CH_GIVEAWAY = '1492594545689628845';
const CH_LINKURI  = '1474068172817567785';
const CH_DOWNLOAD = '1574335458098544780';
const CH_GHID     = '1574335598209146923';
const CH_PACKS    = '1574352106859663502';
const CH_GUIDES   = '1574394804106694656';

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
        .setName('panel')
        .setDescription('[ADMIN] Trimite panoul de tickete în canal'),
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
            .setTitle('👋 Bun venit pe serverul KRSoptim!')
            .setDescription(
                '**KRSoptim** este cel mai avansat tool de optimizare Windows pentru gaming din România.\n\n' +
                '> 🎮 Crește FPS-ul în CS2, Valorant, GTA V și multe altele\n' +
                '> ⚡ 50+ optimizări aplicate într-un singur click\n' +
                '> 🔒 Licență permanentă legată de hardware-ul tău\n\n' +
                '**Navigează pe server:**\n' +
                '📋 <#' + CH_INFO + '> — Informații despre KRSoptim\n' +
                '📦 <#' + CH_PACKS + '> — Pachete și prețuri\n' +
                '⬇ <#' + CH_DOWNLOAD + '> — Descarcă aplicația\n' +
                '📖 <#' + CH_GHID + '> — Ghid de activare\n' +
                '🎫 <#' + TICKET_CHANNEL + '> — Cumpără sau contactează support\n\n' +
                '*Folosește comenzile slash `/verify`, `/mykey`, `/stats`*'
            )
            .setImage('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim Performance Suite · v2.5.0' })
            .setTimestamp()]
    });

    // ── INFO ──
    await sendIfEmpty(CH_INFO, {
        embeds: [new EmbedBuilder()
            .setColor(0x00aaff)
            .setTitle('ℹ️ Despre KRSoptim')
            .setDescription('**KRSoptim** este o suită completă de optimizări Windows pentru gaming.')
            .addFields(
                { name: '🎯 Ce face?', value: 'Aplică 50+ tweaks testate în registry, kernel și drivere pentru FPS maxim și input lag zero.', inline: false },
                { name: '🔒 Siguranță', value: '100% safe — nu atingem fișierele jocurilor și nu interferăm cu anti-cheat.', inline: false },
                { name: '♾️ Licență', value: 'Permanentă, legată de hardware-ul tău (HWID). Supraviețuiește reinstalării Windows.', inline: false },
                { name: '🎮 Jocuri compatibile', value: 'CS2 · Valorant · GTA V · Fortnite · Apex · FiveM · și 220+ altele', inline: false },
                { name: '📊 Statistici', value: '500+ utilizatori · Rating 4.9★ · 50+ optimizări', inline: false },
            )
            .setThumbnail('https://krsoptim.rf.gd/logo.png')
            .setFooter({ text: 'KRSoptim · Făcut cu ❤️ pentru gameri din România' })]
    });

    // ── DOWNLOAD ──
    await sendIfEmpty(CH_DOWNLOAD, {
        embeds: [new EmbedBuilder()
            .setColor(0x00aaff)
            .setTitle('⬇️ Download KRSoptim')
            .setDescription('Descarcă gratuit și testează. Pachetele premium se activează după cumpărare.')
            .addFields(
                { name: '🔗 Link download', value: '[krsoptim-api.onrender.com/download](https://krsoptim-api.onrender.com/download)', inline: false },
                { name: '🌐 Site oficial', value: '[krsoptim.rf.gd](https://krsoptim.rf.gd)', inline: false },
                { name: '⚙️ Cerințe', value: 'Windows 10 / 11 · 64-bit · Administrator', inline: false },
                { name: '📦 Versiune', value: 'v2.5.0', inline: true },
                { name: '✅ Viruși', value: 'Fără malware', inline: true },
            )
            .setFooter({ text: 'KRSoptim · Download gratuit' })]
    });

    // ── GHID APLICATIE ──
    await sendIfEmpty(CH_GHID, {
        embeds: [new EmbedBuilder()
            .setColor(0x00cc88)
            .setTitle('📖 Ghid de activare KRSoptim')
            .setDescription('Urmează acești pași pentru a activa pachetul tău.')
            .addFields(
                { name: '01 · Descarcă', value: 'Descarcă KRSoptim din <#' + CH_DOWNLOAD + '>.', inline: false },
                { name: '02 · Rulează ca Admin', value: 'Click dreapta pe `KRSoptim.exe` → **Executați ca administrator**.', inline: false },
                { name: '03 · Introdu cheia', value: 'Introdu cheia primită pe email sau de la admin în câmpul de activare.', inline: false },
                { name: '04 · Selectează pachetul', value: 'Apasă pe butonul pachetului tău (BRONZ / SILVER / DIAMOND).', inline: false },
                { name: '05 · Aplică', value: 'Apasă **Apply** și așteaptă ~30 secunde.', inline: false },
                { name: '06 · Restart', value: 'Dă restart la PC și simți diferența!', inline: false },
                { name: '⚠️ Probleme?', value: 'Deschide un ticket în <#' + TICKET_CHANNEL + '>.', inline: false },
            )
            .setFooter({ text: 'KRSoptim · Suport disponibil 24/7 pe Discord' })]
    });

    // ── OPTIMIZATION PACKS ──
    await sendIfEmpty(CH_PACKS, {
        embeds: [
            new EmbedBuilder()
                .setColor(0xf59e0b)
                .setTitle('🥉 BRONZ — 25 LEI')
                .setDescription('**Starter Pack** · Curățare & Setări de bază')
                .addFields(
                    { name: 'Include:', value: '✓ Cache + Temp + Shader Cache curatat\n✓ FiveM Cache Cleaner\n✓ Windows Game Mode ON\n✓ HAGS ON\n✓ High Performance Power Plan\n✓ GameDVR OFF\n✓ Mouse Acceleration OFF', inline: false },
                    { name: 'Valabilitate', value: '♾️ Permanent · HWID', inline: true },
                    { name: 'Preț', value: '**25 LEI**', inline: true },
                )
                .setFooter({ text: 'Cumpără în #ticket' }),
            new EmbedBuilder()
                .setColor(0x94a3b8)
                .setTitle('🥈 SILVER — 50 LEI')
                .setDescription('**Advanced Pack** · Debloat & Energie')
                .addFields(
                    { name: 'Include:', value: '✓ Tot ce include BRONZ\n✓ Ultimate Performance Power Plan\n✓ Core Parking OFF\n✓ CPU Boost fără limite\n✓ Game Bar Recording OFF\n✓ Telemetrie OFF\n✓ RAM Cleanup', inline: false },
                    { name: 'Valabilitate', value: '♾️ Permanent · HWID', inline: true },
                    { name: 'Preț', value: '**50 LEI**', inline: true },
                )
                .setFooter({ text: 'Cumpără în #ticket' }),
            new EmbedBuilder()
                .setColor(0x00aaff)
                .setTitle('💎 DIAMOND — 100 LEI')
                .setDescription('**Maximum Performance** · Game Booster Live')
                .addFields(
                    { name: 'Include:', value: '✓ Tot ce include SILVER\n✓ GPU Priority 8 / Scheduling High\n✓ Power Throttling OFF\n✓ Game Booster Live\n✓ 0.5ms Timer Resolution\n✓ AUTO-detect 220+ jocuri\n✓ RAM cleanup la lansare joc\n✓ MPO Disable (optional)', inline: false },
                    { name: 'Valabilitate', value: '♾️ Permanent · HWID', inline: true },
                    { name: 'Preț', value: '**100 LEI**', inline: true },
                )
                .setFooter({ text: 'CEL MAI POPULAR · Cumpără în #ticket' }),
        ]
    });

    // ── LINKURI OFICIALE ──
    await sendIfEmpty(CH_LINKURI, {
        embeds: [new EmbedBuilder()
            .setColor(0x00aaff)
            .setTitle('🔗 Linkuri oficiale KRSoptim')
            .addFields(
                { name: '🌐 Site oficial', value: '[krsoptim.rf.gd](https://krsoptim.rf.gd)', inline: true },
                { name: '⬇️ Download', value: '[Download KRSoptim](https://krsoptim-api.onrender.com/download)', inline: true },
                { name: '💬 Discord', value: '[discord.gg/4n3AafX5XX](https://discord.gg/4n3AafX5XX)', inline: true },
                { name: '📦 GitHub', value: '[github.com/dragosstefan226-cmd](https://github.com/dragosstefan226-cmd)', inline: true },
            )
            .setFooter({ text: 'KRSoptim · Linkuri verificate' })]
    });

    // ── GUIDES ──
    await sendIfEmpty(CH_GUIDES, {
        embeds: [new EmbedBuilder()
            .setColor(0x7b2fff)
            .setTitle('📚 Ghiduri & Tutoriale KRSoptim')
            .setDescription('Colecție de ghiduri pentru a obține performanță maximă.')
            .addFields(
                { name: '🔑 Activare licență', value: 'Vezi <#' + CH_GHID + '> pentru ghidul complet pas cu pas.', inline: false },
                { name: '🎮 Optimizare CS2', value: 'Recomandăm pachetul DIAMOND pentru CS2. GPU Priority 8 + HAGS = FPS maxim.', inline: false },
                { name: '🎮 Optimizare FiveM/GTA V', value: 'FiveM Cache Cleaner inclus în BRONZ. Șterge cache-ul înainte de fiecare sesiune.', inline: false },
                { name: '🔄 Revert optimizări', value: 'Deschide KRSoptim → tab Revert → apasă Revert All. Licența rămâne activă.', inline: false },
                { name: '❓ Alte întrebări', value: 'Deschide ticket în <#' + TICKET_CHANNEL + '>.', inline: false },
            )
            .setFooter({ text: 'KRSoptim · Ghiduri actualizate' })]
    });

    // ── STATUS SUPORT ──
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

// ── Update status la fiecare 5 minute ──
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
            .setFooter({ text: `KRSoptim · Membru #${member.guild.memberCount}` })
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
            .setFooter({ text: 'KRSoptim · Recenzie reală din aplicație' })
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
            '🥉 **BRONZ** — 25 LEI · Curățare + Setări de bază\n' +
            '🥈 **SILVER** — 50 LEI · Debloat + Energie\n' +
            '💎 **DIAMOND** — 100 LEI · Game Booster Live'
        )
        .setThumbnail('https://krsoptim.rf.gd/logo.png')
        .setFooter({ text: 'KRSoptim Performance Suite · v2.5.0' })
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
    client.user.setActivity('KRSoptim · /verify', { type: 3 });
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
                    .setFooter({ text: 'KRSoptim · Licență verificată' })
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
                        { name: '🚀 Versiune', value: ver.version || '2.5.0', inline: true },
                        { name: '🥉 Bronz', value: `${data.by_package?.BRONZ || 0}`, inline: true },
                        { name: '🥈 Silver', value: `${data.by_package?.SILVER || 0}`, inline: true },
                        { name: '💎 Diamond', value: `${data.by_package?.DIAMOND || 0}`, inline: true },
                    )
                    .setFooter({ text: 'KRSoptim · Live Stats' })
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

    // ── /panel (ADMIN) ──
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
            .setFooter({ text: 'KRSoptim Support · Răspundem în maxim 30 minute' })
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
}

// ══════════════════════════════════════════════════════════
//  START
// ══════════════════════════════════════════════════════════
if (!TOKEN) {
    console.error('[Bot] DISCORD_BOT_TOKEN lipsă!');
    process.exit(1);
}
client.login(TOKEN);
