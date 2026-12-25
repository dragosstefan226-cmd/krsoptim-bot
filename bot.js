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
const TICKET_CHANNEL = '1473656170597187675'; // canalul unde apare panoul
const API_URL        = 'https://krsoptim-api.onrender.com';
const ADMIN_PASS     = process.env.KRS_ADMIN_PASS || 'KRSoptim1923';
const ROLE_CUSTOMER  = '1494419820161007858';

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
//  HELPER: trimite panoul de ticket
// ══════════════════════════════════════════════════════════
async function sendTicketPanel(channel) {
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
        new ButtonBuilder()
            .setCustomId('ticket_buy')
            .setLabel('🛒 Cumpărare')
            .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
            .setCustomId('ticket_support')
            .setLabel('🛠 Support')
            .setStyle(ButtonStyle.Secondary),
    );

    await channel.send({ embeds: [embed], components: [row] });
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
    client.user.setActivity('KRSoptim · /verify', { type: 3 }); // Watching
    await registerCommands();

    // Trimite automat panoul dacă nu există
    const ch = await client.channels.fetch(TICKET_CHANNEL).catch(() => null);
    if (ch) {
        const msgs = await ch.messages.fetch({ limit: 10 });
        const hasPanel = msgs.some(m => m.author.id === client.user.id && m.embeds.length > 0);
        if (!hasPanel) {
            await sendTicketPanel(ch);
            console.log('[Bot] Panou tickete trimis.');
        }
    }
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
        await sendTicketPanel(ch);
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
