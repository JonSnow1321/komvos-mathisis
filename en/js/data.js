/* Παράγεται από tools/build_en.py: μην το αλλάζετε με το χέρι. */
/* Κόμβος Μάθησης · ΠΕΡΙΕΧΟΜΕΝΟ ΤΟΥ SITE
   Όλα τα κείμενα και οι αριθμοί που αλλάζουν συχνά είναι εδώ, σε ένα αρχείο.
   sample:true σημαίνει «ενδεικτικό»: το φροντιστήριο το αντικαθιστά με τα πραγματικά στοιχεία
   και η σήμανση «ενδεικτικό» φεύγει μόνη της όταν το sample γίνει false ή αφαιρεθεί. */
window.KM = {
  brand: {
    name: 'Komvos Mathisis',
    slogan: 'Learning Hub, Road to Success',
    phone: '697 288 2736', tel: '+306972882736', wa: '306972882736',
    viber: 'viber://chat?number=%2B306972882736',
    address: 'Agiou Gerasimou 29, 157 71 Zografou',
    map: 'https://maps.google.com/?cid=763030463325892222',
    instagram: 'https://www.instagram.com/komvos_mathisiss/',
    founded: 2023, rating: '5,0', reviews: 60, groupMax: 4
  },

  /* ---------- ΤΑΞΕΙΣ (μία σελίδα η καθεμία) ---------- */
  classes: {
    gymnasio: {
      id: 'gymnasio', label: 'Gymnasio', title: 'Gymnasio', kicker: 'Gymnasio, Years 1, 2 and 3', color: 'teal', icon: 'seed',
      photo: '../media/students-class.webp',
      intro: 'Support in every year of Gymnasio, so the material stays clear and gaps do not pile up.',
      subjects: ['Ancient Greek', 'Modern Greek Language and Essay', 'History', 'Maths', 'Physics', 'Chemistry'],
      team: ['vaseis', 'theoritiki', 'thetiki'],
      hours: { value: '4–6 hours of 60 min / week', sample: true },
      tests: 'A short test every second week and a revision test at the end of each unit.',
      syllabus: [
        ['Year 1 Gymnasio', 'Fractions, decimals, first-degree equations, geometry. Spelling and paragraph structure in Language, first contact with Ancient Greek.'],
        ['Year 2 Gymnasio', 'Algebraic expressions, the Pythagorean theorem, introduction to Physics and Chemistry. Ancient Greek from the original, grammar and syntax.'],
        ['Year 3 Gymnasio', 'Identities, second-degree equations, electricity. Preparation for Lykeio and, where requested, for the Model Lykeia.']
      ],
      faq: [
        ['From which year is it worth starting?', 'The earlier a gap is spotted, the less it costs. Students usually come from Year 2 of Gymnasio, but Year 1 is the calmest year for building habits.'],
        ['How many students in the group?', 'From 1 to 4. With four students the lesson stays a conversation, and the hour lasts 60 full minutes.']
      ],
      when: 'Afternoon groups, Monday to Friday, 15:00 to 19:00.',
      links: ['protypa', 'lykeio']
    },
    lykeio: {
      id: 'lykeio', label: 'Lykeio', title: 'Lykeio, Years 1 and 2', kicker: 'The foundations before the Panhellenic Exams', color: 'blue', icon: 'branch',
      photo: '../media/lesson.webp',
      intro: 'Every year of Lykeio, in groups of 1–4 students where every question finds its time.',
      subjects: ['Ancient Greek (general education and Humanities)', 'Essay and Literature', 'Latin and History (Humanities, Year 2)', 'Algebra and Geometry', 'Physics', 'Chemistry', 'Year 2 track subjects'],
      tracks: [['Humanities', 'Ancient Greek, History, Latin'], ['Sciences', 'Maths, Physics, Chemistry'], ['Health', 'Biology, Chemistry, Physics'], ['Economics', 'Maths, Economics (AOTH), Computer Science']],
      team: ['theoritiki', 'thetiki', 'ygeias', 'oikonomias'],
      hours: { value: '6–8 hours of 60 min / week', sample: true },
      tests: 'A test on every chapter from the start of the year, corrected together with the student.',
      syllabus: [
        ['Year 1 Lykeio', 'Ancient Greek (Xenophon, Thucydides) and Essay with a paragraph plan. Algebra (equations, inequalities, progressions), Geometry, Physics (kinematics, dynamics).'],
        ['Year 2 Lykeio', 'Choosing a track. Humanities: Ancient Greek, Latin, History. Sciences: Maths, Physics, Chemistry. In both, with an eye on Year 3.']
      ],
      faq: [
        ['When do we choose a track?', 'At the end of Year 1. We discuss it with the student and the parents from March, based on grades, aptitudes and target departments. Humanities and Sciences get the same attention and their own teachers.'],
        ['Are there tests from Year 1?', 'Yes. A test is a diagnostic tool, not a punishment, and the habit is built early.']
      ],
      when: 'Afternoon groups, Monday to Friday, 17:00 to 21:00.',
      links: ['gymnasio', 'g-lykeiou', 'protypa']
    },
    'g-lykeiou': {
      id: 'g-lykeiou', label: 'Year 3 Lykeio', title: 'Year 3 Lykeio and the Panhellenic Exams', kicker: 'The exam year', color: 'violet', icon: 'target',
      photo: '../media/students-outside.webp',
      intro: 'Preparation for the Panhellenic Exams with an organised timetable, syllabus cycles and regular tests.',
      subjects: ['Essay and Literature (all tracks)', 'Ancient Greek: taught and unseen text', 'History', 'Latin', 'Maths', 'Physics', 'Chemistry', 'Biology', 'Economics (AOTH) and Computer Science'],
      tracks: [['Humanities', 'Ancient Greek, History, Latin'], ['Sciences', 'Maths, Physics, Chemistry'], ['Health', 'Biology, Chemistry, Physics'], ['Economics', 'Maths, Economics (AOTH), Computer Science']],
      team: ['theoritiki', 'thetiki', 'ygeias', 'oikonomias'],
      hours: { value: '10–14 hours of 60 min / week', sample: true },
      tests: 'A test every week, rotating by subject, and three full-day mock exams a year.',
      syllabus: [
        ['September – December', 'First syllabus cycle. Every chapter closes with a test.'],
        ['January – March', 'Second cycle and combined questions. First mock exam.'],
        ['April – May', 'Revisions, past papers, two mock exams, managing time and stress.'],
        ['June – July', 'University application form: departments, entry thresholds, choices, together with the parents.']
      ],
      faq: [
        ['Can someone join halfway through the year?', 'Only by arrangement and depending on the material already covered. We would rather say “no” than place a student in a group that will not help them.'],
        ['Do you help with the university application form?', 'Yes, with sessions before and after the results.']
      ],
      when: 'Afternoons Monday to Friday, and Saturday mornings for tests.',
      links: ['lykeio', 'sxoli']
    },
    protypa: {
      id: 'protypa', label: 'Model Schools', title: 'Model Gymnasia and Lykeia', kicker: 'Entrance exams', color: 'gold', icon: 'spark',
      photo: '../media/room-tree.webp',
      intro: 'Preparation for the entrance exams of the Model Gymnasia (from Year 6 of primary school) and Model Lykeia (from Year 3 of Gymnasio).',
      subjects: ['Reading comprehension (Modern Greek Language)', 'Maths', 'Multiple-choice question technique', 'Time management'],
      team: ['vaseis', 'theoritiki', 'thetiki'],
      hours: { value: '3–4 hours of 60 min / week, from January', sample: true },
      tests: 'A test with past papers every week and two full mock exams in April and May.',
      syllabus: [
        ['January – February', 'Getting to know the format of the questions. Basic strategies for reading comprehension.'],
        ['March – April', 'Maths: logic, patterns, quick calculations. First mock exam.'],
        ['May', 'Final mock exams, briefing parents on the application and the exam day.']
      ],
      faq: [
        ['When do the exams take place?', 'Every year in late spring, with online registration earlier. As soon as the dates are announced we post them under News.'],
        ['Is early preparation needed?', 'A few months of steady work are enough for a student with good foundations. What matters is getting familiar with the type of questions.']
      ],
      when: 'Saturday morning and one afternoon a week, from January.',
      links: ['gymnasio', 'lykeio']
    },
    sxoli: {
      id: 'sxoli', label: 'University', title: 'University', kicker: 'The destination', color: 'orange', icon: 'cap', virtual: true,
      intro: 'Every student’s goal. All the previous nodes lead here.',
      links: ['g-lykeiou']
    }
  },
  graphEdges: [['protypa', 'gymnasio'], ['protypa', 'lykeio'], ['gymnasio', 'lykeio'], ['lykeio', 'g-lykeiou'], ['g-lykeiou', 'sxoli']],

  /* ---------- Η ΟΜΑΔΑ ΤΩΝ ΚΑΘΗΓΗΤΩΝ ---------- */
  team: {
    count: '10+', years: 15, lesson: 60,
    fields: [
      { id: 'theoritiki', name: 'Humanities track', color: 'gold', icon: 'book',
        subjects: ['Ancient Greek', 'Latin', 'History', 'Essay and Literature'],
        text: 'Philologists for every Humanities subject. The unseen text is practised every week and the Essay is built with a plan, not with ready-made texts.' },
      { id: 'thetiki', name: 'Sciences track', color: 'violet', icon: 'target',
        subjects: ['Maths', 'Physics', 'Chemistry'],
        text: 'Mathematicians, physicists and chemists. Theory becomes an exercise within the lesson, before it goes home.' },
      { id: 'ygeias', name: 'Health Sciences', color: 'teal', icon: 'seed',
        subjects: ['Biology', 'Chemistry', 'Physics'],
        text: 'For medical and biological departments, with emphasis on track Biology and Chemistry.' },
      { id: 'oikonomias', name: 'Economics and Computer Science', color: 'blue', icon: 'branch',
        subjects: ['Economics (AOTH)', 'Computer Science', 'Maths'],
        text: 'Economists and computer scientists for the departments of Economics, Management and Computer Science.' },
      { id: 'vaseis', name: 'Gymnasio and Model Schools', color: 'orange', icon: 'spark',
        subjects: ['Language and Ancient Greek', 'Maths', 'Physics and Chemistry'],
        text: 'The same teachers build the foundations from Year 1 of Gymnasio, so that Lykeio finds the child ready.' }
    ]
  },

  /* ---------- ΕΠΙΤΥΧΙΕΣ (ενδεικτικά, συμπληρώνονται) ---------- */
  successes: {
    sample: true,
    years: [
      { year: '2025', pct: 92, students: 13, schools: ['NKUA', 'NTUA', 'UniWA', 'AUEB', 'Univ. of Piraeus'] },
      { year: '2024', pct: 88, students: 9, schools: ['NKUA', 'NTUA', 'Agricultural Univ.', 'UniWA'] }
    ],
    protypa: { year: '2025', admitted: 4, sat: 6 },
    note: 'Share of Year 3 Lykeio students admitted to one of their top three choices.'
  },

  /* ---------- ΙΣΤΟΡΙΕΣ ΑΠΟΦΟΙΤΩΝ ---------- */
  alumni: [
    { name: 'Maria P.’s daughters', from: 'Gymnasio, six years at Komvos', to: 'University students who still drop by the centre',
      text: '“A second home for my daughters. For six years they supported us, with outings, walks, trips and lesson hours inside and outside the timetable if needed.”', source: 'From a Google review', photo: '../media/excursion-rocks.webp' },
    { name: 'The class of 2025', from: 'Year 3 Lykeio, New Year’s cake in January', to: 'Panhellenic Exams in June, university in September',
      text: '“The students’ continued successes in the Panhellenic Exams prove it, after all. The children feel safe and motivated.”', source: 'Ioannis S., Google', photo: '../media/vasilopita.webp' },
    { name: 'Komvos on tour', from: 'One trip a year, since 2023', to: 'The third season, with a full coach',
      text: '“Learning is not only the desk, and today we lived it differently. A trip with Komvos Mathisis and we came back full of experiences.”', source: 'From our Instagram', photo: '../media/excursion-bus.webp' }
  ],

    hours: { 1: [15, 22], 2: [15, 22], 3: [15, 22], 4: [15, 22], 5: [15, 22], 6: [9, 15.5], 0: null },

  /* ---------- ΚΡΙΤΙΚΕΣ (από Google) ---------- */
  reviews: [
    { who: 'Maria P.', when: '3 months ago', color: 'orange', text: 'What can I say about Komvos Mathisis... A second home for my daughters. For six years they supported and helped us. Even now that they are university students they still go and show up. With real interest and care for their students, as if they were family. I recommend it without reservation.' },
    { who: 'Alkmini Z.', when: '5 months ago', color: 'violet', text: 'The best tutoring centre in the Municipality of Zografou for anyone who wants to see their children succeed in the Panhellenic Exams. The teachers are thoroughly qualified, good at getting the material across and truly willing to help each student individually. The organisation is excellent, tests are held regularly and the atmosphere is ideal for study and concentration.' },
    { who: 'Ioannis S.', when: '5 months ago', color: 'teal', text: 'Mrs Sofia and her colleagues have created a warm family environment with real interest, respect, courtesy, love and care for every student. The children feel safe and motivated. The students’ continued successes in the Panhellenic Exams prove it, after all. I recommend it without reservation.' },
    { who: 'Stella Z.', when: 'Google', color: 'blue', text: '“At Komvos Mathisis they come in as pupils and leave as university students!”' }
  ],

  /* ---------- INSTAGRAM (πραγματικές αναρτήσεις) ---------- */
  instagram: [
    { img: '../media/students-front.webp', cap: 'All together in front of the shop window', url: 'https://www.instagram.com/komvos_mathisiss/p/DEsUyyaoWzR/' },
    { img: '../media/excursion-rocks.webp', cap: 'Komvos on tour', url: 'https://www.instagram.com/komvos_mathisiss/p/DGpwEZlIKDc/' },
    { img: '../media/vasilopita.webp', cap: 'New Year’s cake 2025', url: 'https://www.instagram.com/komvos_mathisiss/p/DEsU4gXoXjN/' },
    { img: '../media/lesson.webp', cap: 'Lesson time', url: 'https://www.instagram.com/komvos_mathisiss/reel/DgkPDOSNAHH/' },
    { img: '../media/excursion-bus.webp', cap: 'The coach for the trip', url: 'https://www.instagram.com/komvos_mathisiss/p/DULoryWjOUW/' },
    { img: '../media/cake.webp', cap: 'The birthday cake', url: 'https://www.instagram.com/komvos_mathisiss/p/DVWQfmRjF2h/' }
  ],

  /* ---------- ΝΕΑ & ΑΡΘΡΑ ---------- */
  posts: {
    n1: { kind: 'news', date: '18 December 2026', iso: '2026-12-18', title: 'Holiday opening hours', teaser: 'Which days we will be open over Christmas and New Year.',
      body: '<p>Over the holidays the centre runs on adjusted hours:</p><ul><li>Until Tuesday 23 December: lessons as normal.</li><li>24 December to 1 January: closed.</li><li>Friday 2 and Saturday 3 January: Year 3 Lykeio revisions, by arrangement.</li><li>From Monday 5 January: normal timetable and cutting of the New Year’s cake.</li></ul><p>Happy holidays to all our students and their families!</p>' },
    n2: { kind: 'news', date: '15 December 2026', iso: '2026-12-15', title: 'Enrolment in the groups', teaser: 'When each group starts and how to reserve a place for your child.',
      body: '<p>The groups for the second term are filling up. Because they have up to 4 students, places are few.</p><ul><li>Gymnasio: new starters every Monday, after a short introductory meeting.</li><li>Years 1–2 Lykeio: afternoon groups, 1–2 places each.</li><li>Year 3 Lykeio: by arrangement only, depending on the material already covered.</li></ul><p>See the free places in the weekly timetable and book an introductory meeting through the site.</p>' },
    n3: { kind: 'news', date: '2 December 2026', iso: '2026-12-02', title: 'Model Schools: the entrance exams', teaser: 'What you need to know about the exams and the registration.',
      body: '<p>The entrance exams for the Model Gymnasia and Lykeia take place every year in late spring, with registration opening earlier on the Ministry’s online platform.</p><ul><li>The subjects examined are Reading comprehension (Modern Greek Language) and Maths.</li><li>The questions are multiple choice and call for quick, clear thinking.</li><li>Preparation at Komvos starts in January, with past papers.</li></ul><p>As soon as this year’s dates are announced, you will see them here and on our Instagram.</p>' },
    a1: { kind: 'article', date: 'Article', title: 'How the Year 3 Lykeio week is organised', teaser: 'A study plan that leaves room for rest too.', color: 'violet',
      body: '<p>Year 3 of Lykeio is not won with endless hours but with a steady rhythm. The plan we suggest:</p><ul><li><strong>Monday–Friday:</strong> 2–3 hours of study after the tutoring centre, always that day’s subject first.</li><li><strong>Saturday:</strong> revision of the week and one timed test.</li><li><strong>Sunday:</strong> rest. The brain needs one day without exam questions.</li></ul><p>Every month we close a syllabus cycle and “lock” it with a revision test, so that in May nothing is being read for the first time.</p>' },
    a2: { kind: 'article', date: 'Article', title: 'Gymnasio: how gaps are closed before they grow', teaser: 'Small revisions every week and questions without embarrassment.', color: 'teal',
      body: '<p>Gaps in Gymnasio are small and silent. A fraction not understood in Year 1 becomes a problem with equations in Year 2 and a nightmare in Year 3 Physics.</p><ul><li>Every week, 15 minutes of revision on the basics of the previous year.</li><li>Questions without embarrassment: in a group of four nobody “hides”.</li><li>Short tests that show what needs work, before the school grade shows it.</li></ul>' },
    a3: { kind: 'article', date: 'Article', title: 'What a test tells us', teaser: 'How we read it together with the student, without stress over the grade.', color: 'gold',
      body: '<p>The grade is the least useful piece of information in a test. What counts is <em>where</em> the marks were lost.</p><ul><li>Careless mistakes: they need rhythm and checking, not more material.</li><li>Mistakes of understanding: they need a return to the theory, with a different example.</li><li>Blank answers: they need time management and strategy.</li></ul><p>That is why we correct every test together with the student and tell the parents what we are working on, not only “what mark they got”.</p>' }
  },

  /* ---------- ΚΟΥΙΖ 60 ΔΕΥΤΕΡΟΛΕΠΤΩΝ (ανά μάθημα, επίπεδο Γυμνασίου–Λυκείου) ---------- */
  quiz: [
    { s: 'math', q: 'What is 15% of 240?', a: ['24', '36', '48', '32'], c: 1 },
    { s: 'math', q: 'The solution of the equation 3x − 7 = 11?', a: ['x = 4', 'x = 6', 'x = 5', 'x = 3'], c: 1 },
    { s: 'math', q: 'The sum of the angles of a triangle is', a: ['90°', '180°', '270°', '360°'], c: 1 },
    { s: 'math', q: 'Which number is prime?', a: ['21', '27', '29', '33'], c: 2 },
    { s: 'physics', q: 'SI unit of force:', a: ['Joule', 'Watt', 'Newton', 'Pascal'], c: 2 },
    { s: 'physics', q: 'A body is in free fall. Its acceleration is approximately', a: ['1 m/s²', '5 m/s²', '10 m/s²', '100 m/s²'], c: 2 },
    { s: 'physics', q: 'Light travels fastest', a: ['in water', 'in glass', 'in air', 'in a vacuum'], c: 3 },
    { s: 'chem', q: 'Chemical formula of water:', a: ['HO', 'H₂O', 'H₂O₂', 'OH₂'], c: 1 },
    { s: 'chem', q: 'Which gas do plants produce through photosynthesis?', a: ['Carbon dioxide', 'Nitrogen', 'Oxygen', 'Hydrogen'], c: 2 },
    { s: 'chem', q: 'The pH of a neutral solution is', a: ['0', '7', '10', '14'], c: 1 },
    { s: 'bio', q: 'The “power plant” of the cell is', a: ['the nucleus', 'the mitochondrion', 'the ribosome', 'the membrane'], c: 1 },
    { s: 'bio', q: 'How many chromosomes does a human cell have?', a: ['23', '44', '46', '48'], c: 2 },
    { s: 'bio', q: 'DNA has the shape of a', a: ['single helix', 'double helix', 'circle', 'straight line'], c: 1 },
    { s: 'greek', q: 'The word “democracy” comes from the Greek words', a: ['δῆμος + κράτος', 'δῆμος + ἀρχή', 'δῆμος + νόμος', 'δῆμος + πόλις'], c: 0 },
    { s: 'greek', q: 'Which Greek spelling is correct?', a: ['Ότι και να γίνει', 'Ό,τι και να γίνει', 'Ότι, και να γίνει', 'Ό τι και να γίνει'], c: 1 },
    { s: 'greek', q: 'Pericles’ “Funeral Oration” survives in the work of', a: ['Herodotus', 'Xenophon', 'Thucydides', 'Plato'], c: 2 },
    { s: 'greek', q: 'The word “philosophy” literally means', a: ['love of knowledge', 'love of wisdom', 'wise thought', 'friend of truth'], c: 1 },
    { s: 'hist', q: 'The Greek War of Independence began in', a: ['1815', '1821', '1827', '1832'], c: 1 },
    { s: 'hist', q: 'The first governor of Greece was', a: ['Otto', 'Kolokotronis', 'Kapodistrias', 'Trikoupis'], c: 2 },
    { s: 'hist', q: 'The Fall of Constantinople took place in', a: ['1204', '1453', '1492', '1571'], c: 1 },
    { s: 'latin', q: '“Carpe diem” means', a: ['seize the day', 'I came, I saw, I conquered', 'know thyself', 'time flows'], c: 0 },
    { s: 'latin', q: '“Veni, vidi, vici” was said by', a: ['Cicero', 'Augustus', 'Julius Caesar', 'Nero'], c: 2 },
    { s: 'latin', q: 'The Latin word “aqua” means', a: ['air', 'fire', 'earth', 'water'], c: 3 }
  ],
  subjects: { math: ['Maths', 'violet'], physics: ['Physics', 'blue'], chem: ['Chemistry', 'teal'], bio: ['Biology', 'orange'], greek: ['Ancient and Modern Greek', 'gold'], hist: ['History', 'orange'], latin: ['Latin', 'violet'] },

  /* ---------- ΠΕΡΙΟΔΙΚΟΣ ΠΙΝΑΚΑΣ: τα πρώτα 36 στοιχεία, με μια πρόταση το καθένα ---------- */
  elements: [
    ['H', 'Hydrogen', 1, 1, 'The lightest and most abundant element in the universe.'],
    ['He', 'Helium', 1, 18, 'First discovered on the Sun, before it was found on Earth.'],
    ['Li', 'Lithium', 2, 1, 'It lives in your phone’s battery.'],
    ['Be', 'Beryllium', 2, 2, 'Hard, light, used in space telescopes.'],
    ['B', 'Boron', 2, 13, 'It makes glass withstand sudden changes of temperature.'],
    ['C', 'Carbon', 2, 14, 'Diamond and pencil lead: the same element, a different arrangement.'],
    ['N', 'Nitrogen', 2, 15, '78% of the air you breathe.'],
    ['O', 'Oxygen', 2, 16, 'Without it, neither fire nor breathing.'],
    ['F', 'Fluorine', 2, 17, 'The most reactive non-metal. A little in toothpaste is enough.'],
    ['Ne', 'Neon', 2, 18, 'The red neon signs are its work.'],
    ['Na', 'Sodium', 3, 1, 'Half of table salt is this. On its own, it explodes in water.'],
    ['Mg', 'Magnesium', 3, 2, 'At the heart of chlorophyll, so in every leaf.'],
    ['Al', 'Aluminium', 3, 13, 'Kitchen foil and soft-drink cans.'],
    ['Si', 'Silicon', 3, 14, 'Sand, glass and every computer processor.'],
    ['P', 'Phosphorus', 3, 15, 'In your bones and in your DNA.'],
    ['S', 'Sulfur', 3, 16, 'The smell of a rotten egg, from its compounds.'],
    ['Cl', 'Chlorine', 3, 17, 'The other half of salt and the swimming-pool cleaner.'],
    ['Ar', 'Argon', 3, 18, 'A “lazy” gas, which is why it fills light bulbs.'],
    ['K', 'Potassium', 4, 1, 'Bananas are full of it. Your nerves need it.'],
    ['Ca', 'Calcium', 4, 2, 'Bones, teeth and the lime on the walls.'],
    ['Sc', 'Scandium', 4, 3, 'Rare, light, in bicycles and baseball bats.'],
    ['Ti', 'Titanium', 4, 4, 'As strong as steel, half the weight. In implants and aeroplanes.'],
    ['V', 'Vanadium', 4, 5, 'A pinch in steel turns it into a spring.'],
    ['Cr', 'Chromium', 4, 6, 'The shine on taps and the colours of the ruby.'],
    ['Mn', 'Manganese', 4, 7, 'Essential in steel and in ordinary batteries.'],
    ['Fe', 'Iron', 4, 8, 'In your blood it carries oxygen. And it holds up bridges.'],
    ['Co', 'Cobalt', 4, 9, 'The deep blue in glass and porcelain.'],
    ['Ni', 'Nickel', 4, 10, 'In coins and rechargeable batteries.'],
    ['Cu', 'Copper', 4, 11, 'Every cable in your home.'],
    ['Zn', 'Zinc', 4, 12, 'It protects iron from rust.'],
    ['Ga', 'Gallium', 4, 13, 'It melts in the palm of your hand, at 30 °C.'],
    ['Ge', 'Germanium', 4, 14, 'The first transistors were made from it.'],
    ['As', 'Arsenic', 4, 15, 'The poison of the novels. Today, in LEDs.'],
    ['Se', 'Selenium', 4, 16, 'Named after Selene, the Moon.'],
    ['Br', 'Bromine', 4, 17, 'The only non-metal that is liquid at room temperature.'],
    ['Kr', 'Krypton', 4, 18, 'Not Superman’s planet. A quiet noble gas.']
  ],

  /* ---------- ΜΗΧΑΝΗ ΜΟΡΙΩΝ: ενδεικτικές ζώνες (οι βάσεις αλλάζουν κάθε χρόνο) ---------- */
  moria: {
    sample: true,
    subjectsByField: {
      thetiki: ['Essay', 'Maths', 'Physics', 'Chemistry'],
      ygeias: ['Essay', 'Biology', 'Physics', 'Chemistry'],
      anthropistiki: ['Essay', 'Ancient Greek', 'History', 'Latin'],
      oikonomias: ['Essay', 'Maths', 'Computer Science', 'Economics (AOTH)']
    },
    bands: [
      [18500, 'Medical schools, Athens Law School, many NTUA schools'],
      [17000, 'Electrical Engineering, Computer Science at NKUA, Pharmacy, Psychology'],
      [15000, 'Regional engineering schools, Economics at AUEB, Philology in Athens'],
      [12500, 'Many departments at NKUA, UniWA, Univ. of Piraeus'],
      [10000, 'Departments of regional universities in every field'],
      [0, 'The choice of department depends on the field and the year. We talk it through in the application-form sessions.']
    ]
  },

  /* ---------- ΤΟ ΑΡΧΑΙΟ ΤΗΣ ΗΜΕΡΑΣ ---------- */
  words: [
    ['σχολή', 'In ancient Greek it meant “free time”. Hence school: learning is what you do when you are not working.'],
    ['μαθητής', 'From the verb μανθάνω, “I learn”. A μαθητής, a student, is anyone who learns, at any age.'],
    ['κόμβος', 'An ancient word for a “knot” or “bond”. Today: the point where roads meet. And tutoring centres.'],
    ['ἐπιτυχία', 'From ἐπιτυγχάνω: “I hit the target”. It means success, and the luck (τύχη) inside it is the ἐπί that you add yourself.'],
    ['φυσική', 'From φύσις, nature. The first “physicists” were the Ionian philosophers who asked “what is the world made of”.'],
    ['χημεία', 'Chemistry: most likely from the Arabic al-kīmiyā, which may preserve the Greek χυμεία, “the casting of metals”.'],
    ['βιολογία', 'Βίος + λόγος. Βίος is life as a journey, the life you live, not only the life you have.'],
    ['μαθηματικά', 'From μάθημα: “that which is learned”. For the Pythagoreans, mathematics was simply “the lessons”.'],
    ['θεωρία', 'Theory: from θεωρῶ, “I look carefully”. A θεωρός was the envoy sent to watch the games.'],
    ['πρόβλημα', 'From προβάλλω: something “thrown in front of you”. The name itself says it is there to be overcome.'],
    ['ἀπορία', 'Privative α + πόρος, “passage”. An ἀπορία, a question, is finding no way through. Until you ask.'],
    ['ἐνέργεια', 'Ἐν + ἔργον. “That which is in the work”. Aristotle coined it for philosophy, Physics borrowed it.'],
    ['ἄτομο', 'Privative α + τέμνω: “that which cannot be cut”. Democritus said it first, 2,400 years before we saw it.'],
    ['ἱστορία', 'From ἵστωρ, “one who knows because he inquired”. History means inquiry, not memorisation.']
  ],

  /* ---------- ΠΑΝΕΛΛΑΔΙΚΕΣ: κατά προσέγγιση ημερομηνία έναρξης ---------- */
  panelladikes: { month: 5, day: 29, note: 'The exact dates are announced by the Ministry every spring.' }
};
