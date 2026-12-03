// Recognises games on Windows from the foreground window: the program (name / install folder)
// or, for web browsers, the tab title (browsers put the page title in the window title).

const BROWSERS = /^(chrome|msedge|firefox|opera|opera_gx|brave|browser|vivaldi|iexplore|coccoc|yandex|arc|zen)$/i;

// Installed games: install folders of the big stores and launchers
const GAME_PATHS = [
  /\\steamapps\\common\\/i,
  /\\epic games\\(?!launcher)/i,
  /\\riot games\\(?!riot client)/i,
  /\\roblox\\versions\\/i,
  /\\garena\\/i,
  /\\ubisoft game launcher\\games\\/i,
  /\\gog galaxy\\games\\/i,
  /\\ea games\\/i,
  /\\xboxgames\\/i,
  /\\minecraft/i,
  /\\hoyoplay\\games\\|\\genshin impact|\\star rail/i,
  /\\battle\.net\\(?!battle\.net)/i,
];

// Well-known game executables (lower-case, without .exe)
const GAME_PROCESSES = new Set([
  "robloxplayerbeta", "minecraft.windows", "minecraftlauncher", "javaw", "league of legends", "leagueclient",
  "valorant-win64-shipping", "fortniteclient-win64-shipping", "genshinimpact", "yuanshen", "starrail", "zenlesszonezero",
  "cs2", "csgo", "dota2", "gta5", "gtav", "tslgame", "overwatch", "among us", "osu!", "terraria", "fallguys_client",
  "rocketleague", "r5apex", "eldenring", "palworld-win64-shipping", "wuthering waves", "client-win64-shipping",
  "lol", "fifa23", "fc24", "fc25", "pvz", "plantsvszombies", "geometrydash", "stumble guys", "bluestacks", "hd-player",
  "ldplayer", "dnplayer", "noxplayer", "memu", "gameloop", "androidemulator", "androidemulatoren",
]);

// Web game sites and game words in tab titles
const WEB_GAME_TITLE = new RegExp(
  [
    "poki", "y8", "friv", "crazy ?games", "miniclip", "kizi", "agame", "game ?vui", "gamevui", "tro ?choi",
    "trò ?chơi", "chơi game", "game online", "1001 ?games", "coolmath", "krunker", "slither\\.io", "agar\\.io",
    "\\.io ?game", "now\\.gg", "roblox", "minecraft", "game24h", "24h ?game", "itch\\.io", "armor ?games",
    "kongregate", "newgrounds", "lagged", "gamepix", "gamedistribution", "addicting ?games", "play ?online ?free",
    "subway surfers", "geometry dash", "among us", "free fire", "liên quân", "lien quan", "pubg", "zing ?play",
  ].join("|"),
  "i"
);

export interface Foreground {
  name: string; // process name
  title: string;
  path: string;
}

export interface GameMatch {
  isGame: boolean;
  label: string; // shown to the student, e.g. "Roblox" or "Game trên web: Poki"
}

export function parseForegroundLine(line: string): Foreground {
  const [name = "", title = "", path = ""] = line.split("|");
  return { name: name.trim(), title: title.trim(), path: path.trim() };
}

// Social media / video: allowed, only counted (long continuous use → warning + parent report)
const SOCIAL_PROCESSES: Record<string, string> = {
  zalo: "Zalo", messenger: "Messenger", discord: "Discord", telegram: "Telegram", whatsapp: "WhatsApp",
  tiktok: "TikTok", instagram: "Instagram", facebook: "Facebook", viber: "Viber", skype: "Skype",
};
const WEB_SOCIAL_TITLE: [RegExp, string][] = [
  [/tiktok/i, "TikTok"],
  [/youtube/i, "YouTube"],
  [/messenger/i, "Messenger"],
  [/facebook/i, "Facebook"],
  [/instagram/i, "Instagram"],
  [/zalo/i, "Zalo"],
  [/discord/i, "Discord"],
  [/twitter|\bx\.com\b/i, "X (Twitter)"],
  [/threads/i, "Threads"],
  [/telegram/i, "Telegram"],
  [/twitch/i, "Twitch"],
  [/netflix/i, "Netflix"],
];

export function detectSocial(fg: Foreground): GameMatch {
  const name = fg.name.toLowerCase();
  if (!name) return { isGame: false, label: "" };
  if (BROWSERS.test(name)) {
    for (const [re, label] of WEB_SOCIAL_TITLE) if (re.test(fg.title)) return { isGame: true, label };
    return { isGame: false, label: fg.name };
  }
  const label = SOCIAL_PROCESSES[name];
  return label ? { isGame: true, label } : { isGame: false, label: fg.name };
}

export function detectGame(fg: Foreground): GameMatch {
  const name = fg.name.toLowerCase();
  if (!name) return { isGame: false, label: "" };
  if (BROWSERS.test(name)) {
    const m = fg.title.match(WEB_GAME_TITLE);
    if (m) {
      const site = m[0].replace(/\s+/g, " ").trim();
      return { isGame: true, label: `Game trên web (${site})` };
    }
    return { isGame: false, label: fg.name };
  }
  // Java is only a game when it is Minecraft
  if (name === "javaw" || name === "java") {
    return /minecraft/i.test(fg.title) ? { isGame: true, label: "Minecraft" } : { isGame: false, label: fg.name };
  }
  if (GAME_PROCESSES.has(name) || GAME_PATHS.some((re) => re.test(fg.path))) {
    const pretty = fg.title && fg.title.length <= 40 ? fg.title : fg.name;
    return { isGame: true, label: pretty };
  }
  return { isGame: false, label: fg.name };
}
