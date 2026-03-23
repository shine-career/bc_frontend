import mainContentData from "../main-content-data.json";
import {
  HASH_GAME_TEMPLATES,
  HASH_GAME_DEFAULT_CONFIG,
} from "@/constants/games";

const { card9 } = mainContentData;

export const generateHashGames = () => {
  const baseGames = card9;
  const extendedGames = [];

  extendedGames.push(...baseGames);

  const gameTemplates = HASH_GAME_TEMPLATES;
  const {
    BACKGROUND_IMAGE,
    BETTING_ADDRESS,
    ROUTE_PREFIX,
    TRANSFER_BETTING_SUFFIX,
    PAGE_BETTING_SUFFIX,
  } = HASH_GAME_DEFAULT_CONFIG;

  gameTemplates.forEach((template) => {
    const gameSlug = template.title.toLowerCase().replace(/\s+/g, "");
    extendedGames.push({
      title: template.title,
      chances: template.chances,
      background: BACKGROUND_IMAGE,
      bettingAddress: BETTING_ADDRESS,
      leftButtonLink: `${ROUTE_PREFIX}/${gameSlug}${TRANSFER_BETTING_SUFFIX}`,
      rightButtonLink: `${ROUTE_PREFIX}/${gameSlug}${PAGE_BETTING_SUFFIX}`,
    });
  });

  return extendedGames;
};

import { GAME_IMAGE_CONFIG } from "@/constants/games";

export const generateGameImages = () => {
  const gameImages = [];
  const { COUNT, PREFIX, EXTENSION, PATH_PREFIX } = GAME_IMAGE_CONFIG;

  for (let i = 1; i <= COUNT; i++) {
    const gameNumber = i.toString().padStart(2, "0");
    gameImages.push({
      id: `game-${gameNumber}`,
      image: `${PATH_PREFIX}${PREFIX}${gameNumber}${EXTENSION}`,
      title: `${PREFIX} ${gameNumber}`,
      link: `/hashgames/game${gameNumber}`,
    });
  }
  return gameImages;
};
