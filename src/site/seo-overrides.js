// Metadata only: do not import these strings into the visible page renderer.
// Canonical and language URLs remain owned by site-config.js.
export const seoOverrides = {
 en: {
  '': {title:'Liquid Sensory Floor Tiles for Kids Ages 3+',description:'Bring moving color to indoor play with BIJOYISM liquid sensory floor tiles for ages 3+. Explore eight-tile collections and ideas for home or classroom play.'},
  products:{title:'Compare Liquid Sensory Tile Collections',description:'Compare Animal Discovery, Color Duos, and Aqua Tones by animal artwork and liquid colors. Each set has eight tiles for ages 3+. Find your collection.'},
  'products/td01-animal-discovery':{title:'Animal Discovery Liquid Sensory Tiles, 8-Piece Set',description:'Explore Animal Discovery: eight liquid sensory tiles with printed animals for ages 3+. Press or step to move the liquid, then name animals and tell stories.'},
  'products/td02-color-duos':{title:'Color Duos Liquid Sensory Tiles, 8-Piece Set',description:'Explore Color Duos: eight liquid sensory tiles with two-color patterns and no animal artwork, for ages 3+. Try color choices and short indoor paths.'},
  'products/td03-aqua-tones':{title:'Aqua Tones Blue-Green Sensory Tiles, 8-Piece Set',description:'Explore Aqua Tones: four blue and four green liquid sensory tiles, without animal artwork, for ages 3+. Arrange a short path or watch the colors move.'},
  schools:{title:'Liquid Sensory Tiles for Preschools and Classrooms',description:'Plan classroom play with BIJOYISM liquid sensory tiles for ages 3+. Compare collections, explore group activities, and find setup, care, and testing information.'},
  about:{title:'About BIJOYISM: Sensory Play for Kids',description:'Learn about BIJOYISM, operated by Shenzhen Hengzhian Technology Co., Ltd., and its liquid sensory floor tiles for children ages 3 and up.'},
  contact:{title:'Contact BIJOYISM',description:'Contact BIJOYISM for product support, school and organization inquiries, and customization information. Email support@bijoyism.cn for assistance.'},
  faq:{title:'Sensory Floor Tile Questions and Answers',description:'Find answers about BIJOYISM liquid sensory floor tiles, including ages, indoor use, dimensions, care, testing information, and choosing a collection.'},
  buying:{title:'Buying and After-Sales Support',description:'Find BIJOYISM purchase and after-sales information. Orders are completed on the selected platform, where prices, shipping, and return terms apply.'},
  privacy:{title:'Privacy and Contact Information',description:'Read how BIJOYISM handles inquiries, contact information, language preferences, and third-party purchases. Contact support@bijoyism.cn with questions.'},
  'shop/compare':{description:'Compare BIJOYISM Animal Discovery, Color Duos, and Aqua Tones by artwork, colors, shared size, and starter games. Eight tiles per set, ages 3+.'},
  'guides/liquid-sensory-tiles':{description:'Understand liquid sensory tiles for ages 3+: how they work, a three-tile setup, shared specifications, and choosing or combining BIJOYISM collections.'},
  'guides/care':{description:'Learn how to clean, dry, inspect, and store BIJOYISM liquid sensory floor tiles, with guidance for indoor use and checking for damage before play.'},
  'guides/testing':{description:'Read the shared testing and CPC information for BIJOYISM TD01, TD02, and TD03, including document numbers, applicable requirements, and scope limitations.'},
 },
 zh: {
  '':{title:'3 岁及以上儿童液体感官地垫',description:'用 BIJOYISM 液体感官地垫，为家庭和教室的室内游戏添一点流动色彩。每套八片，适合 3 岁及以上儿童；探索三个系列与日常玩法。'},
  products:{title:'液体感官地垫三个系列怎么选',description:'按动物图案和液体配色，比较动物探索、缤纷双色和水漾色彩。三个系列均为八片装，适合 3 岁及以上儿童；选择喜欢的系列，查看详情与购买入口。'},
  'products/td01-animal-discovery':{title:'动物探索液体感官地垫，8 片装',description:'动物探索包含八片带动物印刷图案的液体感官地垫，适合 3 岁及以上儿童。按压或踩踏时观察液体流动，一起认动物、讲故事；动物图案本身不会移动。'},
  'products/td02-color-duos':{title:'缤纷双色液体感官地垫，8 片装',description:'缤纷双色包含八片无动物图案的双色液体感官地垫，适合 3 岁及以上儿童。选颜色、看双色流动，或在室内排一条短路线，探索不同玩法。'},
  'products/td03-aqua-tones':{title:'水漾色彩蓝绿液体感官地垫，8 片装',description:'水漾色彩包含四片蓝色与四片绿色液体感官地垫，无动物印刷图案，适合 3 岁及以上儿童。在室内排一条短路线，或一起观察流动色彩。'},
  'shop/compare':{description:'按动物图案、液体配色和入门玩法，比较 BIJOYISM 动物探索、缤纷双色与水漾色彩。查看共同规格、一套八片的用法与跨系列搭配要求。'},
  'guides/liquid-sensory-tiles':{description:'了解 BIJOYISM 液体感官地垫的使用方式、三片入门摆法、共同规格和系列选择。查看单系列及组合玩法的片数与适用条件，适合 3 岁及以上儿童。'},
  schools:{title:'幼儿园与课堂液体感官地垫玩法',description:'用 BIJOYISM 液体感官地垫组织适合 3 岁及以上儿童的室内课堂游戏。按活动主题选系列，查看玩法步骤、轮流安排、护理与检测信息。'},
  privacy:{description:'了解 BIJOYISM 如何处理咨询、联系信息和语言偏好，以及第三方购买平台的隐私说明。如有问题，请联系 support@bijoyism.cn。'},
 }
};

export function brandedTitle(title) {
 return title.includes('BIJOYISM') ? title : `${title} | BIJOYISM`;
}
