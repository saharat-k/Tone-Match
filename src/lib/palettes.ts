import type { MakeupPalette, MonkLevel, Undertone } from './contracts';

function getDepthGroup(level: MonkLevel): 'light' | 'medium' | 'deep' {
  if (level <= 3) return 'light';
  if (level <= 7) return 'medium';
  return 'deep';
}

const PALETTES: Record<string, MakeupPalette> = {
  'warm-light': {
    undertone: 'warm',
    depthGroup: 'light',
    lip: {
      recommended: [
        { hex: '#E07A5F', nameTh: 'พีชคอรัล (Peach Coral)', nameEn: 'Peach Coral' },
        { hex: '#D46A5E', nameTh: 'ชมพูอมส้ม (Warm Salmon)', nameEn: 'Warm Salmon' },
        { hex: '#C85A32', nameTh: 'ส้มอิฐอ่อน (Soft Terracotta)', nameEn: 'Soft Terracotta' },
        { hex: '#D98A6C', nameTh: 'นู้ดพีช (Nude Apricot)', nameEn: 'Nude Apricot' },
      ],
      avoid: [
        { hex: '#8E2464', nameTh: 'ม่วงบานเย็นอมฟ้า (Blue Magenta)', nameEn: 'Blue Magenta' },
        { hex: '#B86B8F', nameTh: 'ชมพูบาร์บี้ติดม่วง (Icy Pink)', nameEn: 'Icy Cool Pink' },
      ],
    },
    blush: {
      recommended: [
        { hex: '#F29E8E', nameTh: 'พีชใส (Soft Peach)', nameEn: 'Soft Peach' },
        { hex: '#E8836B', nameTh: 'คอรัลอ่อน (Warm Apricot)', nameEn: 'Warm Apricot' },
        { hex: '#D97B66', nameTh: 'กุหลาบอมส้ม (Warm Rose)', nameEn: 'Warm Rose' },
        { hex: '#E5A383', nameTh: 'นู้ดแชมเปญ (Champagne Nude)', nameEn: 'Champagne Nude' },
      ],
      avoid: [
        { hex: '#C96A9B', nameTh: 'ชมพูม่วงลาเวนเดอร์ (Cool Lavender Pink)', nameEn: 'Lavender Pink' },
        { hex: '#8B3A62', nameTh: 'พลัมเข้มอมม่วง (Deep Cool Plum)', nameEn: 'Deep Cool Plum' },
      ],
    },
    eyeshadow: {
      recommended: [
        { hex: '#EED2B5', nameTh: 'แชมเปญทอง (Warm Champagne)', nameEn: 'Warm Champagne' },
        { hex: '#C68B59', nameTh: 'น้ำตาลคาราเมล (Caramel Bronze)', nameEn: 'Caramel Bronze' },
        { hex: '#D49A7B', nameTh: 'พีชชิมเมอร์ (Peach Shimmer)', nameEn: 'Peach Shimmer' },
        { hex: '#8C583A', nameTh: 'น้ำตาลทองแดง (Copper Brown)', nameEn: 'Copper Brown' },
      ],
      avoid: [
        { hex: '#7A8B99', nameTh: 'เทาเงินสโมกกี้ (Icy Silver Grey)', nameEn: 'Icy Silver Grey' },
        { hex: '#5D4E7A', nameTh: 'ม่วงอมเทา (Cool Slate Purple)', nameEn: 'Cool Slate Purple' },
      ],
    },
  },
  'warm-medium': {
    undertone: 'warm',
    depthGroup: 'medium',
    lip: {
      recommended: [
        { hex: '#B84A39', nameTh: 'ส้มอิฐ (Terracotta Brick)', nameEn: 'Terracotta Brick' },
        { hex: '#C95B48', nameTh: 'คอรัลเข้ม (Spiced Coral)', nameEn: 'Spiced Coral' },
        { hex: '#A33E2F', nameTh: 'แดงมะเขือเทศสุก (Warm Chili Red)', nameEn: 'Warm Chili Red' },
        { hex: '#B9725B', nameTh: 'นู้ดน้ำตาลอุ่น (Cinnamon Nude)', nameEn: 'Cinnamon Nude' },
      ],
      avoid: [
        { hex: '#D98CB3', nameTh: 'ชมพูนมติดขาว (Pastel Cool Pink)', nameEn: 'Pastel Cool Pink' },
        { hex: '#7B2869', nameTh: 'ม่วงฟูเชีย (Cool Fuchsia)', nameEn: 'Cool Fuchsia' },
      ],
    },
    blush: {
      recommended: [
        { hex: '#D66D55', nameTh: 'ส้มซันเซ็ต (Terracotta Blush)', nameEn: 'Terracotta Blush' },
        { hex: '#C96B59', nameTh: 'พีชอมน้ำตาล (Toasted Peach)', nameEn: 'Toasted Peach' },
        { hex: '#E07A5F', nameTh: 'คอรัลอบอุ่น (Warm Coral)', nameEn: 'Warm Coral' },
        { hex: '#B85D43', nameTh: 'บรอนซ์โรส (Bronzed Rose)', nameEn: 'Bronzed Rose' },
      ],
      avoid: [
        { hex: '#E6A8C5', nameTh: 'ชมพูพาสเทลขาว (Baby Cool Pink)', nameEn: 'Baby Cool Pink' },
        { hex: '#A45A87', nameTh: 'ม่วงライแลค (Cool Lilac)', nameEn: 'Cool Lilac' },
      ],
    },
    eyeshadow: {
      recommended: [
        { hex: '#D4A359', nameTh: 'ทองโบราณ (Antique Gold)', nameEn: 'Antique Gold' },
        { hex: '#A65E38', nameTh: 'บรอนซ์ทองแดง (Rich Copper)', nameEn: 'Rich Copper' },
        { hex: '#7D4427', nameTh: 'น้ำตาลช็อกโกแลตอุ่น (Warm Espresso)', nameEn: 'Warm Espresso' },
        { hex: '#C87A51', nameTh: 'ส้มอำพัน (Amber Ochre)', nameEn: 'Amber Ochre' },
      ],
      avoid: [
        { hex: '#9BA8B5', nameTh: 'เงินฟรอสต์ (Frosty Silver)', nameEn: 'Frosty Silver' },
        { hex: '#6C7A9C', nameTh: 'ฟ้าอมเทา (Cool Periwinkle)', nameEn: 'Cool Periwinkle' },
      ],
    },
  },
  'warm-deep': {
    undertone: 'warm',
    depthGroup: 'deep',
    lip: {
      recommended: [
        { hex: '#8F2418', nameTh: 'แดงอิฐเข้ม (Spiced Crimson)', nameEn: 'Spiced Crimson' },
        { hex: '#9E3D26', nameTh: 'ส้มสนิม (Rust Copper)', nameEn: 'Rust Copper' },
        { hex: '#6E2B1E', nameTh: 'น้ำตาลช็อกโกแลต (Warm Espresso Brown)', nameEn: 'Espresso Brown' },
        { hex: '#B34B34', nameTh: 'ปะการังเพลิง (Fiery Papaya)', nameEn: 'Fiery Papaya' },
      ],
      avoid: [
        { hex: '#E8A5C4', nameTh: 'ชมพูพาสเทลลอย (Pale Frost Pink)', nameEn: 'Pale Frost Pink' },
        { hex: '#B89AC9', nameTh: 'ม่วงอ่อนซีด (Ashy Mauve)', nameEn: 'Ashy Pale Mauve' },
      ],
    },
    blush: {
      recommended: [
        { hex: '#B8432E', nameTh: 'ส้มタンเจอรีนเข้ม (Deep Tangerine)', nameEn: 'Deep Tangerine' },
        { hex: '#9C3428', nameTh: 'อิฐเผา (Burnt Sienna)', nameEn: 'Burnt Sienna' },
        { hex: '#C76D3A', nameTh: 'ทองแดงโกลว์ (Golden Ochre)', nameEn: 'Golden Ochre' },
        { hex: '#8A2B29', nameTh: 'เบอร์กันดีอุ่น (Warm Garnet)', nameEn: 'Warm Garnet' },
      ],
      avoid: [
        { hex: '#E3B5C8', nameTh: 'ชมพูขาวลอยผิว (Chalky Baby Pink)', nameEn: 'Chalky Baby Pink' },
        { hex: '#9E7BB5', nameTh: 'ม่วงหม่นติดเทา (Ashy Lavender)', nameEn: 'Ashy Lavender' },
      ],
    },
    eyeshadow: {
      recommended: [
        { hex: '#C98A2C', nameTh: 'ทองคำ 24K (Molten 24K Gold)', nameEn: 'Molten 24K Gold' },
        { hex: '#9E4722', nameTh: 'ทองแดงเข้ม (Burnished Copper)', nameEn: 'Burnished Copper' },
        { hex: '#4F2817', nameTh: 'น้ำตาลไหม้ (Deep Cocoa)', nameEn: 'Deep Cocoa' },
        { hex: '#6B5B2B', nameTh: 'เขียวมะกอกทอง (Olive Gold)', nameEn: 'Olive Gold' },
      ],
      avoid: [
        {
          hex: '#C2CBD4',
          nameTh: 'ขาวเงินติดเทา (Chalky White Silver)',
          nameEn: 'Chalky White Silver',
        },
        { hex: '#8A8599', nameTh: 'เทาอมม่วงซีด (Pale Ash Taupe)', nameEn: 'Pale Ash Taupe' },
      ],
    },
  },
  'cool-light': {
    undertone: 'cool',
    depthGroup: 'light',
    lip: {
      recommended: [
        { hex: '#C85A7C', nameTh: 'ชมพูกุหลาบ (Cool Rose Pink)', nameEn: 'Cool Rose Pink' },
        { hex: '#A63A64', nameTh: 'ราสป์เบอร์รี่ (Raspberry Berry)', nameEn: 'Raspberry Berry' },
        { hex: '#B56B82', nameTh: 'ชมพูตุ่น (Soft Mauve)', nameEn: 'Soft Mauve' },
        { hex: '#B81D38', nameTh: 'แดงเชอร์รี่ (Blue-Based Cherry Red)', nameEn: 'Cherry Red' },
      ],
      avoid: [
        { hex: '#D97B3E', nameTh: 'ส้มแครอท (Orange Ochre)', nameEn: 'Orange Ochre' },
        { hex: '#C78A52', nameTh: 'นู้ดเหลือง (Yellow Beige Nude)', nameEn: 'Yellow Beige Nude' },
      ],
    },
    blush: {
      recommended: [
        { hex: '#E38AAE', nameTh: 'ชมพูกลีบกุหลาบ (Petal Pink)', nameEn: 'Petal Pink' },
        { hex: '#C97A9E', nameTh: 'ชมพูม่วงライแลค (Cool Berry Flush)', nameEn: 'Cool Berry Flush' },
        { hex: '#D4748C', nameTh: 'โรสพิงค์ (Rosy Flush)', nameEn: 'Rosy Flush' },
        { hex: '#B86888', nameTh: 'พลัมอ่อน (Soft Plum)', nameEn: 'Soft Plum' },
      ],
      avoid: [
        { hex: '#D97B38', nameTh: 'ส้มจัด (Warm Tangerine)', nameEn: 'Warm Tangerine' },
        { hex: '#B87B3E', nameTh: 'บรอนซ์เหลืองจัด (Yellow Ochre Bronze)', nameEn: 'Yellow Bronze' },
      ],
    },
    eyeshadow: {
      recommended: [
        { hex: '#D8B8C8', nameTh: 'โรสควอตซ์ (Rose Quartz Shimmer)', nameEn: 'Rose Quartz Shimmer' },
        { hex: '#8A7385', nameTh: 'น้ำตาลอมเทามอฟ (Cool Mauve Taupe)', nameEn: 'Cool Mauve Taupe' },
        { hex: '#635366', nameTh: 'ม่วงพลัมสโมกกี้ (Smoky Plum)', nameEn: 'Smoky Plum' },
        { hex: '#C2C7D0', nameTh: 'เงินแพลตตินัม (Platinum Silver)', nameEn: 'Platinum Silver' },
      ],
      avoid: [
        { hex: '#C98A2C', nameTh: 'ทองเหลืองจัด (Brass Yellow Gold)', nameEn: 'Brass Yellow Gold' },
        { hex: '#B85A28', nameTh: 'ส้มสนิม (Rust Orange)', nameEn: 'Rust Orange' },
      ],
    },
  },
  'cool-medium': {
    undertone: 'cool',
    depthGroup: 'medium',
    lip: {
      recommended: [
        { hex: '#9E2A52', nameTh: 'เบอร์รี่เข้ม (Crushed Berry)', nameEn: 'Crushed Berry' },
        { hex: '#A82038', nameTh: 'แดงรูบี้ (Ruby Crimson)', nameEn: 'Ruby Crimson' },
        { hex: '#944D68', nameTh: 'กุหลาบตุ่นเข้ม (Deep Mauve Rose)', nameEn: 'Deep Mauve Rose' },
        { hex: '#7A234A', nameTh: 'ไวน์พลัม (Plum Wine)', nameEn: 'Plum Wine' },
      ],
      avoid: [
        { hex: '#E08245', nameTh: 'ส้มพีชอมเหลือง (Neon Apricot)', nameEn: 'Neon Apricot' },
        { hex: '#C79265', nameTh: 'นู้ดเบจติดเหลือง (Sallow Beige Nude)', nameEn: 'Yellowish Beige' },
      ],
    },
    blush: {
      recommended: [
        { hex: '#B84B72', nameTh: 'ราสป์เบอร์รี่โรส (Raspberry Rose)', nameEn: 'Raspberry Rose' },
        { hex: '#9E4770', nameTh: 'เบอร์รี่พลัม (Berry Plum)', nameEn: 'Berry Plum' },
        { hex: '#C45B78', nameTh: 'ชมพูแครนเบอร์รี่ (Cranberry Pink)', nameEn: 'Cranberry Pink' },
        { hex: '#A65872', nameTh: 'โรสวูดโทนเย็น (Cool Rosewood)', nameEn: 'Cool Rosewood' },
      ],
      avoid: [
        { hex: '#D97A36', nameTh: 'ส้มแมนดาริน (Mandarin Orange)', nameEn: 'Mandarin Orange' },
        { hex: '#C28A48', nameTh: 'น้ำตาลเหลืองมัสตาร์ด (Mustard Ochre)', nameEn: 'Mustard Ochre' },
      ],
    },
    eyeshadow: {
      recommended: [
        { hex: '#B892A4', nameTh: 'พิงค์พิวเตอร์ (Rose Pewter)', nameEn: 'Rose Pewter' },
        { hex: '#735869', nameTh: 'น้ำตาลเทาอมม่วง (Cool Espresso Taupe)', nameEn: 'Cool Taupe' },
        { hex: '#593652', nameTh: 'อเมทิสต์เข้ม (Deep Amethyst)', nameEn: 'Deep Amethyst' },
        { hex: '#8F96A3', nameTh: 'เงินรมดำ (Gunmetal Silver)', nameEn: 'Gunmetal Silver' },
      ],
      avoid: [
        { hex: '#D48A28', nameTh: 'เหลืองมัสตาร์ดทอง (Marigold Yellow)', nameEn: 'Marigold Yellow' },
        { hex: '#B85422', nameTh: 'ส้มทองแดงจัด (Bright Copper Orange)', nameEn: 'Copper Orange' },
      ],
    },
  },
  'cool-deep': {
    undertone: 'cool',
    depthGroup: 'deep',
    lip: {
      recommended: [
        { hex: '#6B1438', nameTh: 'ไวน์เบอร์กันดี (Deep Bordeaux Wine)', nameEn: 'Bordeaux Wine' },
        { hex: '#8A1232', nameTh: 'แดงทับทิมสด (Blue-Red Ruby)', nameEn: 'Blue-Red Ruby' },
        { hex: '#591B42', nameTh: 'พลัมแบล็กเบอร์รี่ (Blackberry Plum)', nameEn: 'Blackberry Plum' },
        { hex: '#9E245C', nameTh: 'มาเจนต้าสด (Rich Magenta Berry)', nameEn: 'Rich Magenta Berry' },
      ],
      avoid: [
        { hex: '#E59B6E', nameTh: 'นู้ดพีชซีดลอย (Pale Peach Nude)', nameEn: 'Pale Peach Nude' },
        { hex: '#D97B38', nameTh: 'ส้มเหลืองนีออน (Yellow Orange)', nameEn: 'Yellow Orange' },
      ],
    },
    blush: {
      recommended: [
        {
          hex: '#8F1D52',
          nameTh: 'ฟูเชียเบอร์รี่เข้ม (Deep Fuchsia Berry)',
          nameEn: 'Deep Fuchsia Berry',
        },
        { hex: '#751E46', nameTh: 'ไวน์เรซิน (Raisin Wine)', nameEn: 'Raisin Wine' },
        { hex: '#A62658', nameTh: 'ทับทิมสด (Pomegranate Flush)', nameEn: 'Pomegranate Flush' },
        { hex: '#632148', nameTh: 'พลัมเข้ม (Rich Mulberry)', nameEn: 'Rich Mulberry' },
      ],
      avoid: [
        { hex: '#E8B89A', nameTh: 'พีชขาวลอยผิว (Chalky Light Peach)', nameEn: 'Chalky Light Peach' },
        { hex: '#C98A42', nameTh: 'เหลืองมัสตาร์ด (Yellow Ochre)', nameEn: 'Yellow Ochre' },
      ],
    },
    eyeshadow: {
      recommended: [
        { hex: '#7A3B69', nameTh: 'ม่วงอเมทิสต์เมทัลลิก (Royal Amethyst)', nameEn: 'Royal Amethyst' },
        { hex: '#2B3B6B', nameTh: 'น้ำเงินซัฟไฟร์ (Sapphire Navy)', nameEn: 'Sapphire Navy' },
        { hex: '#8C6278', nameTh: 'โรสโครมเข้ม (Cool Rose Chrome)', nameEn: 'Cool Rose Chrome' },
        { hex: '#3D3542', nameTh: 'เทาชาร์โคลอมม่วง (Obsidian Plum)', nameEn: 'Obsidian Plum' },
      ],
      avoid: [
        { hex: '#E5C687', nameTh: 'ทองซีดติดเหลือง (Pale Yellow Gold)', nameEn: 'Pale Yellow Gold' },
        { hex: '#C76D32', nameTh: 'ส้มขมิ้น (Turmeric Orange)', nameEn: 'Turmeric Orange' },
      ],
    },
  },
  'neutral-light': {
    undertone: 'neutral',
    depthGroup: 'light',
    lip: {
      recommended: [
        { hex: '#C96A6E', nameTh: 'ชมพูโรสวูด (Balanced Rosewood)', nameEn: 'Balanced Rosewood' },
        { hex: '#D47B72', nameTh: 'ชมพูพีชกลาง (Peachy Pink)', nameEn: 'Peachy Pink' },
        { hex: '#B8545B', nameTh: 'ชมพูกลีบบัว (Dusty Rose)', nameEn: 'Dusty Rose' },
        { hex: '#B52432', nameTh: 'แดงคลาสสิก (True Balanced Red)', nameEn: 'True Classic Red' },
      ],
      avoid: [
        { hex: '#3D2B38', nameTh: 'ม่วงดำมืดจัด (Goth Blackened Purple)', nameEn: 'Blackened Purple' },
        {
          hex: '#E89B3C',
          nameTh: 'ส้มเหลืองนีออน (Neon Yellow-Orange)',
          nameEn: 'Neon Yellow-Orange',
        },
      ],
    },
    blush: {
      recommended: [
        { hex: '#E08A8A', nameTh: 'ชมพูระเรื่อธรรมชาติ (Natural Flush)', nameEn: 'Natural Flush' },
        {
          hex: '#D47B78',
          nameTh: 'โรสพีชสมดุล (Balanced Rose Peach)',
          nameEn: 'Balanced Rose Peach',
        },
        { hex: '#C9787E', nameTh: 'ดัสตี้โรส (Soft Dusty Rose)', nameEn: 'Soft Dusty Rose' },
        { hex: '#D99482', nameTh: 'นู้ดกุหลาบ (Nude Rose)', nameEn: 'Nude Rose' },
      ],
      avoid: [
        { hex: '#D96B27', nameTh: 'ส้มแสดจัด (Harsh Neon Orange)', nameEn: 'Harsh Neon Orange' },
        { hex: '#7A286B', nameTh: 'ม่วงเข้มโดด (Harsh Deep Violet)', nameEn: 'Harsh Deep Violet' },
      ],
    },
    eyeshadow: {
      recommended: [
        { hex: '#D9B8A6', nameTh: 'โรสโกลด์ (Soft Rose Gold)', nameEn: 'Soft Rose Gold' },
        { hex: '#9E8276', nameTh: 'น้ำตาลเทากลาง (Neutral Taupe)', nameEn: 'Neutral Taupe' },
        {
          hex: '#785A4E',
          nameTh: 'น้ำตาลเอสเพรสโซ่กลาง (Balanced Mink Brown)',
          nameEn: 'Balanced Mink Brown',
        },
        { hex: '#E8D4C5', nameTh: 'แชมเปญไข่มุก (Pearl Champagne)', nameEn: 'Pearl Champagne' },
      ],
      avoid: [
        { hex: '#D98A1E', nameTh: 'เหลืองขมิ้นจัด (Harsh Yellow Ochre)', nameEn: 'Harsh Yellow Ochre' },
        { hex: '#4A6B82', nameTh: 'ฟ้าเทาเย็นจัด (Icy Steel Blue)', nameEn: 'Icy Steel Blue' },
      ],
    },
  },
  'neutral-medium': {
    undertone: 'neutral',
    depthGroup: 'medium',
    lip: {
      recommended: [
        { hex: '#A8484E', nameTh: 'โรสวูดเข้ม (Rich Rosewood)', nameEn: 'Rich Rosewood' },
        { hex: '#B53842', nameTh: 'แดงแตงโม (Watermelon Red)', nameEn: 'Watermelon Red' },
        { hex: '#9E5452', nameTh: 'นู้ดน้ำตาลอมชมพู (Spiced Mauve Nude)', nameEn: 'Spiced Mauve Nude' },
        { hex: '#8F2432', nameTh: 'แดงก่ำสมดุล (Balanced Crimson)', nameEn: 'Balanced Crimson' },
      ],
      avoid: [
        {
          hex: '#E8B2C8',
          nameTh: 'ชมพูนมขาวลอย (White-Based Pastel Pink)',
          nameEn: 'White-Based Pastel Pink',
        },
        { hex: '#E08A38', nameTh: 'ส้มเหลืองสะท้อนแสง (Neon Marigold)', nameEn: 'Neon Marigold' },
      ],
    },
    blush: {
      recommended: [
        { hex: '#C46266', nameTh: 'โรสวูดอบอุ่นกำลังดี (Desert Rose)', nameEn: 'Desert Rose' },
        { hex: '#B85A68', nameTh: 'เบอร์รี่กุหลาบ (Rose Berry)', nameEn: 'Rose Berry' },
        { hex: '#C96E5E', nameTh: 'คอรัลโรส (Coral Rose)', nameEn: 'Coral Rose' },
        { hex: '#A65B58', nameTh: 'นู้ดซินนามอนโรส (Cinnamon Rose)', nameEn: 'Cinnamon Rose' },
      ],
      avoid: [
        {
          hex: '#E6B8CE',
          nameTh: 'ชมพูพาสเทลติดขาว (Chalky Pastel Pink)',
          nameEn: 'Chalky Pastel Pink',
        },
        {
          hex: '#D97B28',
          nameTh: 'ส้มเหลืองจัด (Vivid Yellow Orange)',
          nameEn: 'Vivid Yellow Orange',
        },
      ],
    },
    eyeshadow: {
      recommended: [
        { hex: '#C4927A', nameTh: 'บรอนซ์โรสโกลด์ (Rose Gold Bronze)', nameEn: 'Rose Gold Bronze' },
        { hex: '#85655B', nameTh: 'น้ำตาลมอคค่า (Mocha Taupe)', nameEn: 'Mocha Taupe' },
        {
          hex: '#593E38',
          nameTh: 'ดาร์กช็อกโกแลตสมดุล (Neutral Dark Cocoa)',
          nameEn: 'Neutral Dark Cocoa',
        },
        { hex: '#B59B8E', nameTh: 'พิวเตอร์แชมเปญ (Soft Pewter)', nameEn: 'Soft Pewter' },
      ],
      avoid: [
        { hex: '#A8B8C8', nameTh: 'ฟ้าเงินฟรอสต์ขาว (Frosty Ice Blue)', nameEn: 'Frosty Ice Blue' },
        { hex: '#D99B26', nameTh: 'เหลืองทองจัด (Bright Canary Gold)', nameEn: 'Bright Canary Gold' },
      ],
    },
  },
  'neutral-deep': {
    undertone: 'neutral',
    depthGroup: 'deep',
    lip: {
      recommended: [
        {
          hex: '#7A1C28',
          nameTh: 'แดงไวน์คลาสสิก (Classic Merlot Red)',
          nameEn: 'Classic Merlot Red',
        },
        {
          hex: '#6E2E32',
          nameTh: 'น้ำตาลเชอร์รี่ช็อกโกแลต (Chocolate Cherry)',
          nameEn: 'Chocolate Cherry',
        },
        {
          hex: '#8F2B3E',
          nameTh: 'เบอร์รี่โรสเข้ม (Deep Rosewood Berry)',
          nameEn: 'Deep Rosewood Berry',
        },
        {
          hex: '#5C2928',
          nameTh: 'นู้ดเอสเพรสโซ่ (Rich Espresso Nude)',
          nameEn: 'Rich Espresso Nude',
        },
      ],
      avoid: [
        { hex: '#E8B5C8', nameTh: 'ชมพูขาวลอยผิว (Chalky Pale Pink)', nameEn: 'Chalky Pale Pink' },
        {
          hex: '#D9B29C',
          nameTh: 'นู้ดเบจขาวซีด (Concealer Pale Beige)',
          nameEn: 'Concealer Pale Beige',
        },
      ],
    },
    blush: {
      recommended: [
        { hex: '#9E2B3E', nameTh: 'ทับทิมเข้ม (Deep Pomegranate)', nameEn: 'Deep Pomegranate' },
        { hex: '#8A333A', nameTh: 'กุหลาบไวน์แดง (Spiced Wine Rose)', nameEn: 'Spiced Wine Rose' },
        { hex: '#B3423E', nameTh: 'แดงคอรัลเข้ม (Rich Hibiscus)', nameEn: 'Rich Hibiscus' },
        { hex: '#782B38', nameTh: 'พลัมเรซินสมดุล (Warm Raisin)', nameEn: 'Balanced Raisin' },
      ],
      avoid: [
        { hex: '#E5C2CE', nameTh: 'ชมพูพาสเทลติดขาว (Ashy Baby Pink)', nameEn: 'Ashy Baby Pink' },
        { hex: '#C8B8C4', nameTh: 'ライแลคซีด (Pale Lilac Grey)', nameEn: 'Pale Lilac Grey' },
      ],
    },
    eyeshadow: {
      recommended: [
        {
          hex: '#B87B5E',
          nameTh: 'โรสบรอนซ์เมทัลลิก (Burnished Rose Bronze)',
          nameEn: 'Burnished Rose Bronze',
        },
        { hex: '#4A302C', nameTh: 'เอสเพรสโซ่เข้ม (Deep Espresso)', nameEn: 'Deep Espresso' },
        { hex: '#6E3B4A', nameTh: 'เบอร์กันดีชิมเมอร์ (Burgundy Shimmer)', nameEn: 'Burgundy Shimmer' },
        {
          hex: '#A6896E',
          nameTh: 'ทองแชมเปญเข้ม (Smoky Champagne Gold)',
          nameEn: 'Smoky Champagne Gold',
        },
      ],
      avoid: [
        {
          hex: '#D4DCE3',
          nameTh: 'ขาวฟรอสต์เทา (Chalky White Frost)',
          nameEn: 'Chalky White Frost',
        },
        { hex: '#A89FB5', nameTh: 'ม่วงพาสเทลติดขาว (Pastel Lavender)', nameEn: 'Pastel Lavender' },
      ],
    },
  },
};

export function getPaletteForProfile(undertone: Undertone, monkLevel: MonkLevel): MakeupPalette {
  const depthGroup = getDepthGroup(monkLevel);
  return PALETTES[`${undertone}-${depthGroup}`];
}
