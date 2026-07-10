/**
 * Text Correction Game - level content.
 * Words wrapped in **double asterisks** are the ones removed from the text
 * and turned into draggable blanks. Difficulty rises with the CEFR level:
 * longer texts, more advanced vocabulary, and more blanks to fix.
 */
const LEVELS = [
    {
        id: 'A1',
        name: 'A1 · Iniciante',
        description: 'Frases simples do dia a dia.',
        text: "Hello! My name **is** Laura. I **am** eight years old. I **live** in a small town with my mom and dad. I **have** one brother and one cat. Every day, I **go** to school by bus. After school, I **play** in the garden with my dog."
    },
    {
        id: 'A2',
        name: 'A2 · Elementar',
        description: 'Uma história curta no passado.',
        text: "Last weekend, my family **went** to the beach. We **left** home early and **arrived** at ten o'clock. The weather was sunny, so we decided to stay all day. My brother **swam** in the sea, and my sister **built** a sandcastle near the water. In the afternoon, we **ate** fish and chips at a small café. Later, we **walked** along the beach and watched the sunset. It was a lovely day, and everyone **felt** very relaxed when we got home."
    },
    {
        id: 'B1',
        name: 'B1 · Intermédio',
        description: 'Um sonho e um plano para o futuro.',
        text: "Marco has always **dreamed** of becoming a professional chef. Since he was a child, he **has** spent hours in the kitchen with his grandmother, learning traditional recipes. Last year, he **decided** to apply for a place at a famous cooking school in Paris. Although the competition was strong, his hard work **paid** off, and he was accepted. Now he **studies** French cuisine every morning and **practises** new techniques every afternoon. If he **passes** his final exam next month, he will **open** his own small restaurant in his hometown. His family **believes** that his passion and determination will **help** him achieve his dream."
    },
    {
        id: 'B2',
        name: 'B2 · Intermédio Alto',
        description: 'Energias renováveis e o seu futuro.',
        text: "Renewable energy has become one of the most **important** topics of our time. Over the past decade, the cost of solar panels has **dropped** significantly, making them **accessible** to millions of households worldwide. Wind farms, too, have **expanded** rapidly, especially along coastal regions where strong winds **provide** a constant source of power. Nevertheless, several **challenges** remain. Energy storage technology must be **improved** before renewable sources can fully **replace** fossil fuels. Governments are now **investing** heavily in research, hoping to **develop** more efficient batteries. Meanwhile, public awareness has **grown**, and more people are **choosing** to reduce their carbon footprint. Experts believe that, if current trends **continue**, renewable energy could **supply** most of the world's electricity within a generation."
    },
    {
        id: 'C1',
        name: 'C1 · Avançado',
        description: 'O debate sobre inteligência artificial.',
        text: "The rapid advancement of artificial intelligence has **sparked** intense debate among scientists, policymakers, and the general public. Proponents **argue** that AI has the potential to **revolutionise** industries ranging from healthcare to transportation, **streamlining** processes that once required extensive human labour. Critics, however, **caution** that without proper regulation, these technologies could **exacerbate** existing inequalities and **undermine** individual privacy. Some economists **predict** that automation will **displace** millions of jobs within the next two decades, while others **contend** that new opportunities will inevitably **emerge** to offset these losses. Meanwhile, ethicists **emphasise** the importance of transparency, insisting that algorithms should be **accountable** to the people they affect. As governments around the world **grapple** with how best to **regulate** this rapidly evolving field, one thing remains clear: the decisions made today will **shape** the technological landscape for generations to come."
    },
    {
        id: 'C2',
        name: 'C2 · Proficiente',
        description: 'A natureza da consciência humana.',
        text: "Few phenomena have **captivated** the public imagination quite like the notion of consciousness, a subject that continues to **elude** precise scientific definition despite centuries of philosophical **inquiry**. Neuroscientists have made **remarkable** strides in mapping neural correlates of awareness, yet a comprehensive theory that **reconciles** subjective experience with objective brain activity remains **elusive**. Some scholars **posit** that consciousness arises from the intricate **interplay** of billions of neurons, while others **contend** that it cannot be fully **reduced** to physical processes alone, however sophisticated our models become. This persistent uncertainty has **fuelled** a resurgence of interest in interdisciplinary approaches, wherein philosophy, physics, and cognitive science **converge** in pursuit of answers. Meanwhile, the advent of increasingly **advanced** artificial systems has **complicated** the debate further, prompting researchers to **reconsider** long-held assumptions about what, if anything, **distinguishes** genuine understanding from mere computation. Whether these questions will ever be **resolved**, or whether they will **endure** as one of humanity's most enduring mysteries, remains to be seen."
    }
];
