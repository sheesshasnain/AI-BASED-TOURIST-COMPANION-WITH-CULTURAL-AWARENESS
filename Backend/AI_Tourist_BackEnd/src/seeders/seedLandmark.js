require("dotenv").config();
const db = require("../config/db");

const landmarks = [
  {
    name: "badshahi_mosque",
    description:
      "The Badshahi Mosque is one of the largest mosques in the world and a masterpiece of Mughal architecture. It was built in 1673 by Emperor Aurangzeb in Lahore, Pakistan. The mosque is famous for its huge courtyard, beautiful marble domes, and red sandstone structure. Thousands of visitors and worshippers come here daily to admire its beauty and spiritual atmosphere. It stands near the Lahore Fort and represents the glory of the Mughal Empire. The mosque is also an important historical and religious landmark of Pakistan. Its grand design and artistic details make it one of the most visited tourist attractions in Lahore.",
    image_path: "badshahi_mosque.jpg",
    latitude: 31.5889,
    longitude: 74.3100,
  },

  {
    name: "data_darbar",
    description:
      "Data Darbar is the shrine of the famous Sufi saint Hazrat Ali Hujwiri, also known as Data Ganj Bakhsh. It is one of the most visited shrines in South Asia and holds great spiritual importance. People from different cities visit this place to pray and seek blessings. The shrine represents peace, love, and Sufi teachings in Islam. Its beautiful architecture and religious environment attract millions of visitors every year. The area around the shrine is always full of activity and devotion. Data Darbar is considered a major religious and cultural symbol of Lahore.",
    image_path: "data_darbar.jpg",
    latitude: 31.5742,
    longitude: 74.3097,
  },

  {
    name: "dehli_gate",
    description:
      "Dehli Gate is one of the historic gates of the Walled City of Lahore. It was originally built during the Mughal period and served as an important entrance to the old city. The gate is surrounded by traditional markets, old buildings, and cultural streets. It reflects the rich history and heritage of ancient Lahore. Many tourists visit this area to explore the architecture and local culture. The gate connects visitors to famous food streets and historical sites nearby. It remains an important reminder of Lahore’s glorious past.",
    image_path: "dehli_gate.jpg",
    latitude: 31.5880,
    longitude: 74.3140,
  },

  {
    name: "eiffel_tower",
    description:
      "The Eiffel Tower replica in Bahria Town Lahore is a modern tourist attraction inspired by the original Eiffel Tower in Paris. It is one of the tallest replicas in the world and attracts thousands of visitors every week. The tower is beautifully illuminated at night, creating a stunning view for tourists and photographers. Families and visitors enjoy restaurants, parks, and entertainment activities around the tower. It represents modern architecture and international inspiration in Pakistan. The landmark has become a popular recreational destination in Lahore. Its unique design makes it one of the most recognizable attractions in Bahria Town.",
    image_path: "eiffel_tower.jpg",
    latitude: 31.3656,
    longitude: 74.1842,
  },

  {
    name: "gpo",
    description:
      "The General Post Office, commonly known as GPO Lahore, is a historic colonial-era building built during British rule. It is located on Mall Road and is famous for its European-style architecture. The building has served as an important communication center for many decades. Its historical design reflects the influence of British administration in the region. Many people admire the structure because of its old architectural beauty and significance. The surrounding area is one of the busiest and most important parts of Lahore. GPO remains a symbol of Lahore’s colonial history and development.",
    image_path: "gpo.jpg",
    latitude: 31.5656,
    longitude: 74.3142,
  },

  {
    name: "lahore_museum",
    description:
      "The Lahore Museum is one of the oldest museums in Pakistan and was established in 1865. It contains a large collection of historical artifacts, Islamic art, manuscripts, coins, and Gandhara sculptures. The museum preserves the rich cultural and historical heritage of the region. Visitors can explore exhibits related to Mughal history, ancient civilizations, and traditional art. The museum building itself is also architecturally beautiful and historically important. Students, researchers, and tourists frequently visit to learn about Pakistan’s past. It is considered one of the most valuable cultural institutions in the country.",
    image_path: "lahore_museum.jpg",
    latitude: 31.5668,
    longitude: 74.3093,
  },

  {
    name: "lahore_railway_station",
    description:
      "Lahore Railway Station is one of the busiest railway stations in Pakistan and was built during the British colonial period. The station is known for its fortress-like design and historical importance. It connects Lahore with many major cities across the country through railway transport. Thousands of passengers use the station daily for travel and transportation. Its architecture reflects a combination of Mughal and British styles. The station has played an important role in the transportation history of Pakistan. It remains a key landmark and transportation hub in Lahore.",
    image_path: "lahore_railway_station.jpg",
    latitude: 31.5916,
    longitude: 74.3096,
  },

  {
    name: "minar_e_pakistan",
    description:
      "Minar-e-Pakistan is a national monument built at the site where the Lahore Resolution was passed in 1940. The monument symbolizes the struggle for the creation of Pakistan. It combines Mughal, Islamic, and modern architectural styles in its design. Thousands of tourists and families visit this landmark every year. The surrounding park area is also a popular recreational spot for visitors. The monument represents unity, independence, and national pride for the people of Pakistan. It is considered one of the most important historical landmarks in the country.",
    image_path: "minar_e_pakistan.jpg",
    latitude: 31.5925,
    longitude: 74.3095,
  },

  {
    name: "shahi_qila",
    description:
      "Shahi Qila, also known as Lahore Fort, is a UNESCO World Heritage Site located in Lahore. The fort was developed during the Mughal era and contains royal palaces, gardens, halls, and beautiful artwork. It represents the architectural brilliance and power of the Mughal Empire. Visitors can explore historical structures such as Sheesh Mahal and Alamgiri Gate inside the fort. The fort attracts tourists from around the world because of its rich history and beauty. It stands next to the Badshahi Mosque and forms an important part of Lahore’s heritage. Shahi Qila remains one of Pakistan’s most famous historical attractions.",
    image_path: "shahi_qila.jpg",
    latitude: 31.5881,
    longitude: 74.3150,
  },

  {
    name: "wazir_khan_mosque",
    description:
      "Wazir Khan Mosque is a beautiful Mughal-era mosque located in the old city of Lahore. It was built in the 17th century during the reign of Emperor Shah Jahan. The mosque is famous for its colorful fresco paintings, tile work, and detailed decorations. It is considered one of the finest examples of Mughal architecture in South Asia. Tourists and photographers visit the mosque to admire its artistic beauty and peaceful environment. The mosque also reflects the cultural richness of Lahore’s old city. Its stunning design makes it one of the most admired historical mosques in Pakistan.",
    image_path: "wazir_khan_mosque.jpg",
    latitude: 31.5820,
    longitude: 74.3130,
  },
];

const seedLandmarks = async () => {
  try {
    console.log("Seeder started...");

    // Connect Database
    await db.sequelize.authenticate();
    console.log("Database connected successfully.");

    // Sync Models
    await db.sequelize.sync();
    console.log("Database synced.");

    // Remove Old Data
    await db.History.truncate({
      cascade: true,
      restartIdentity: true,
    });

    await db.Landmark.truncate({
      cascade: true,
      restartIdentity: true,
    });

    console.log("Old records deleted.");

    // Insert New Data
    const inserted = await db.Landmark.bulkCreate(landmarks, {
      ignoreDuplicates: true,
    });

    console.log(`${inserted.length} landmarks inserted successfully.`);

    // Check Total Records
    const total = await db.Landmark.count();

    console.log(`Total landmarks in database: ${total}`);

    console.log("Seeding completed successfully.");
    process.exit(0);

  } catch (error) {
    console.error("Seeder Error:", error);
    process.exit(1);
  }
};

seedLandmarks();