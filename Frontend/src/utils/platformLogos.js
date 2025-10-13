// Platform logo imports
import leetcodeLogo from '../Assets/download.png';
import gfgLogo from '../Assets/gfg.png';
import CFLogo from '../Assets/CF.png';
import CCLogo from '../Assets/CC.png';

// Platform logo mapping
export const platformLogos = {
  leetcode: leetcodeLogo,
  gfg: gfgLogo,
  codeforces: CFLogo,
  codechef: CCLogo
};

// Function to add logos to platform data
export const addLogosToPlatforms = (platforms) => {
  const updatedPlatforms = {};
  
  Object.keys(platforms).forEach(platformKey => {
    updatedPlatforms[platformKey] = {
      ...platforms[platformKey],
      logo: platformLogos[platformKey],
      name: getPlatformName(platformKey)
    };
  });
  
  return updatedPlatforms;
};

// Function to get platform display name
export const getPlatformName = (platformKey) => {
  const names = {
    leetcode: 'LeetCode',
    gfg: 'GeeksforGeeks',
    codeforces: 'Codeforces',
    codechef: 'CodeChef'
  };
  return names[platformKey] || platformKey;
};
