import taoluWeaponsRack from './images/wushu-traditional-weapons-rack.jpg';

const taoluWeaponsRackMetadata = {
  src: taoluWeaponsRack,
  altText:
    'Illustrative traditional Wushu training apparatus arranged on a dark timber rack, showing staff, broadsword, straight sword, and short stick',
  width: 980,
  height: 648,
  aspectRatio: '980 / 648',
};

/**
 * Local illustrative images extracted from the approved Stitch visual reference.
 * Kept separate from verified KDWA records (athletes, events, dojos, gallery albums,
 * recognitions, and hidden partners) so no generic asset is presented as a confirmed
 * district competition record or event photograph.
 */
export const ILLUSTRATIVE_MEDIA = {
  taoluWeaponsRack: {
    ...taoluWeaponsRackMetadata,
    caption:
      'Illustrative traditional Wushu apparatus (staff, broadsword, straight sword, and short stick).',
  },
};
