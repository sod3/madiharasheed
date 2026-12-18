// Adapted from Madiha Rasheed’s Website Content Document.
export const aboutStoryDefaults = {
  about_story: [
    "I’m Madiha Rasheed, a writer, educator, and entrepreneur from Umer Mangle Goth, Karachi. Faith, growth, and community shape how I write, teach, and work.",
    "I tell stories because honest words can help us look more kindly at our imperfections. I hope my story helps you see what might be possible in your own life.",
  ].join("\n\n"),
  about_student_journey: [
    "My mother was an educator in a family where girls were rarely encouraged to study. When I look back at everything that followed, I start with her decision to send me to school.",
    "## 2009–2011 | The school that kept me learning",
    "I started at a private school in 2009. When my father lost his business two years later, my mother enrolled me at The Citizens Foundation (TCF) School. The fee was Rs. 25 a month.",
    "## 2022 | A scholarship to keep going",
    "When I graduated from TCF School, I earned a merit scholarship to TCF College, competing alongside more than 4,000 students. TCF’s support gave me room to grow as a student and in my faith.",
    "## 2024 onward | From pre-engineering to business",
    "After finishing college, I studied business administration at GU-Tech. I’m now pursuing a BBA Honors degree at Iqra University’s Main Campus with a TCF scholarship.",
    "## What my mother taught me",
    "My faith teaches me that seeking knowledge is a duty for women and men alike. My mother gave my siblings and me both taleem, our education, and tarbiyat, the care and guidance that shaped our character.",
    "> Through her commitment to our education and upbringing, she contributed to shaping the next generation.",
  ].join("\n\n"),
  about_entrepreneurial_journey: [
    "Before I knew what entrepreneurship meant, I knew how it felt to earn money from something I’d learned to do with my hands.",
    "## 2015 | The first hundred rupees",
    "My mother sent me to learn mehndi, or henna, from my khala, a beautician. I earned Rs. 100 for applying henna and went on to work as a henna artist for years.",
    "## 2023 | Learning to pitch an idea",
    "A class with Banson Mah through a program based in Singapore helped me see my work in a new light. Later that year, I pitched an idea to Enterprise Challenge Pakistan and joined its national mentorship program. I learned to research a problem, make a pitch, and plan a budget.",
    "## August 2024 | A book for seven rupees",
    "I charged Rs. 7 a day for the first book I rented out. I ran the service for nearly a year and a half, taking orders from Bahria, Keamari, and other parts of Karachi.",
    "## 2026 | Learning to build systems",
    "Working on my own ventures and with other startups taught me to pay attention to the people and processes that keep a business running. Over time, building those systems became a craft I could practice, just like henna.",
    "> I am still an artist. Now I’m also a systems builder.",
  ].join("\n\n"),
  about_philosophy: [
    "We all have a story to tell. To me, the art of living begins with knowing ourselves and meeting our imperfections with kindness. My faith helps me be patient with myself and gives me the courage to take the next step.",
    "I share what I’m learning with anyone who feels ready to look within. When we discover what we’re capable of, we can change how we live and how we care for the people around us.",
  ].join("\n\n"),
  about_philosophy_quote: "You want change, and change begins with the transformation of yourself.",
};

// Settings saved before the redesign may include the exact previous starter copy.
const previousAboutDefaults = {
  about_student_journey: [
    "My mother, an educator, helped me start school in 2009, at a time when girls in my family were rarely encouraged to study. When my father lost his business in 2011, she enrolled me at The Citizens Foundation (TCF) School. The monthly fee was Rs. 25.",
    "In 2022, I graduated from TCF School and earned a merit scholarship to TCF College, competing alongside more than 4,000 students. After finishing college in 2024, I studied business administration at GU-Tech. I’m now pursuing a BBA Honours degree at Iqra University’s Main Campus on a TCF scholarship.",
    "TCF helped pay for my education and gave me opportunities to grow as a student and as a person. My faith teaches me that seeking knowledge is a duty for women and men alike. My mother gave my siblings and me both taleem, an education, and tarbiyat, the care and guidance that shape our character. She showed me how women shape the next generation through what they teach and the care they give.",
  ].join("\n\n"),
  about_entrepreneurial_journey: [
    "My first paid work was applying mehndi, or henna. In 2015, my mother sent me to learn from my khala, a beautician. I earned Rs. 100 for applying henna and continued working as a henna artist for years.",
    "In 2023, I took a class with Banson Mah through an entrepreneurship programme based in Singapore. Later that year, I pitched an idea to Enterprise Challenge Pakistan and earned a place in its national mentorship programme. I learned how to research a problem, pitch an idea, and plan a budget.",
    "In August 2024, I started renting out books. The first rental cost Rs. 7 a day. I ran the service for nearly a year and a half, taking orders from Bahria, Keamari, and other parts of Karachi. I’ve also started other businesses and worked with startups.",
    "Working with other entrepreneurs taught me to pay attention to the people and processes that keep a business running. I still think of myself as an artist. Building systems has become another way I put that curiosity to work.",
  ].join("\n\n"),
  about_philosophy:
    "We all have a story to tell. I’ve spent my life learning what I call the art of living. I want to share what I’m learning with people who are ready to look within, discover what they’re capable of, and use that understanding to make a difference.",
};

export function aboutStorySource(field: keyof typeof previousAboutDefaults, saved: string) {
  return saved.trim().replace(/\r\n/g, "\n") === previousAboutDefaults[field]
    ? aboutStoryDefaults[field]
    : saved;
}
