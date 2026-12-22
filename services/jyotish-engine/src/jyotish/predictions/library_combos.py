"""Wording for combinations (decision D33): grahas together, more yogas, difficult links, birth stars, life stages.

Data only. Yoga conditions are in ``combos.py``. Two-graha results and birth-star natures follow the common classical
descriptions (Brihat Jataka, Phaladeepika, Saravali) in our own plain words, softened to tendencies.
"""

from __future__ import annotations

# Two grahas in one sign -> (area, tone, text). Rahuvu and Ketuvu are always opposite, so that pair cannot occur.
PAIR: dict[tuple[str, str], tuple[str, int, str]] = {
    ("Ravi", "Chandrudu"): ("character", 0, "Your will and your feelings point the same way. You are focused, and you need breaks from your own thoughts."),
    ("Ravi", "Kujudu"): ("career", 1, "You have drive and courage at work. Lead with patience and people will follow."),
    ("Ravi", "Budhudu"): ("career", 1, "Your thinking and your confidence work together, which helps in planning, advice and administration."),
    ("Ravi", "Guruvu"): ("luck", 1, "Values and leadership go together in you, and people in authority trust you."),
    ("Ravi", "Shukrudu"): ("money", 0, "You like quality and recognition. Balance style with savings."),
    ("Ravi", "Shani"): ("parents", -1, "Duty and pride can pull against each other between you and your father or seniors. Time and respect ease this."),
    ("Ravi", "Rahuvu"): ("career", 0, "You have strong ambition and want to stand out. Keep every step honest and well documented."),
    ("Ravi", "Ketuvu"): ("character", 0, "You are modest about your achievements and may doubt yourself. Your real confidence comes from inside."),
    ("Chandrudu", "Kujudu"): ("money", 1, "You act quickly on opportunities to earn. Cool down before big money decisions."),
    ("Chandrudu", "Budhudu"): ("education", 1, "You learn through stories, talk and memory, and you explain things in a friendly way."),
    ("Chandrudu", "Guruvu"): ("character", 1, "You are kind and optimistic, and people come to you for advice."),
    ("Chandrudu", "Shukrudu"): ("home", 1, "You make a home warm and beautiful, and comforts come to you."),
    ("Chandrudu", "Shani"): ("health", -1, "You take life seriously and may carry worry alone. Rest, sunlight and company lighten it."),
    ("Chandrudu", "Rahuvu"): ("health", -1, "Your imagination is strong, and so is overthinking. Limit screens and news before sleep."),
    ("Chandrudu", "Ketuvu"): ("luck", 0, "You are intuitive and need quiet. Prayer or meditation suits you."),
    ("Kujudu", "Budhudu"): ("education", 0, "You think fast and argue well. Technical and problem-solving subjects suit you."),
    ("Kujudu", "Guruvu"): ("career", 1, "You act with purpose. Law, engineering, sport or leadership with principles suits you."),
    ("Kujudu", "Shukrudu"): ("love", 0, "Your feelings are strong and quick. Give attraction time to become trust."),
    ("Kujudu", "Shani"): ("career", 0, "You push hard and hold back at the same time. Technical, building or disciplined work turns this into strength."),
    ("Kujudu", "Rahuvu"): ("rivals", -1, "You can react too fast when provoked. Waiting one day before you answer saves you trouble."),
    ("Kujudu", "Ketuvu"): ("rivals", 0, "You work with sharp, quiet focus. Technical repair, research or defence skills suit you."),
    ("Budhudu", "Guruvu"): ("education", 1, "You combine facts with wisdom, a good pattern for teaching, writing and advice."),
    ("Budhudu", "Shukrudu"): ("money", 1, "You have a pleasant way with words, which helps in sales, design, media and money."),
    ("Budhudu", "Shani"): ("education", 0, "You learn slowly but deeply, and you are careful with details."),
    ("Budhudu", "Rahuvu"): ("education", 0, "You have a clever, unusual mind, good for technology and media. Check your sources."),
    ("Budhudu", "Ketuvu"): ("education", 0, "Your mind jumps to the answer. Practise showing the steps in between."),
    ("Guruvu", "Shukrudu"): ("money", 1, "Knowledge and comfort both matter to you, and you can earn through good advice and good taste."),
    ("Guruvu", "Shani"): ("career", 1, "You build slowly and wisely, a good pattern for long-term institutions and responsible posts."),
    ("Guruvu", "Rahuvu"): ("luck", 0, "You question tradition and look for your own truth. Choose teachers with care."),
    ("Guruvu", "Ketuvu"): ("luck", 1, "You are drawn to spiritual knowledge and old wisdom."),
    ("Shukrudu", "Shani"): ("marriage", 0, "Affection grows slowly and lasts. Loyalty matters more to you than show."),
    ("Shukrudu", "Rahuvu"): ("love", 0, "You are drawn to the new and unusual. Get to know the real person before you decide."),
    ("Shukrudu", "Ketuvu"): ("love", 0, "You want a deeper bond than most, and you may step back when it feels shallow."),
    ("Shani", "Rahuvu"): ("career", -1, "Work may bring heavy or unusual duties. Follow the rules closely and keep records."),
    ("Shani", "Ketuvu"): ("luck", 0, "Hard lessons make you spiritually strong. Simple living suits you."),
}

# The nature of each birth star, in the usual order from Ashwini to Revati.
STAR = [
    "You start things quickly and like to help. Finishing is the part to practise.",
    "You carry responsibility well and feel things strongly. You keep going when others stop.",
    "You are sharp, honest and warm under a strict surface. You notice what is wrong and want to fix it.",
    "You are charming and steady, and you love beauty, good food and growing things.",
    "You are curious and gentle, and always looking for something new to learn.",
    "You feel deeply and think hard. After every storm you come back clearer.",
    "You bounce back from setbacks, and you share what you have.",
    "You are caring and dependable, and people feel fed and supported around you.",
    "You are perceptive and private, and you understand people quickly.",
    "You respect tradition and family honour, and you carry yourself with dignity.",
    "You enjoy life, art and company, and you know how to relax others.",
    "You keep your word, and people rely on you as a steady friend.",
    "You are skilled with your hands and mind, and quick to find a practical way.",
    "You have an eye for design, and you like things to be well made.",
    "You are independent and flexible, and you need room to move.",
    "You are goal-driven. Once you choose a target, you do not let go easily.",
    "You are loyal and friendly, and you can work well with very different people.",
    "You are protective and capable, and you often take charge without being asked.",
    "You go to the root of things. You would rather know the truth than feel comfortable.",
    "You are hopeful and persuasive, and hard to defeat once you believe in something.",
    "You are responsible and patient, and your wins last.",
    "You are a good listener who learns by hearing, and you connect people.",
    "You are energetic and good with rhythm, groups and resources.",
    "You are independent and observant, and drawn to healing, science or hidden facts.",
    "You are intense and idealistic, with a serious side that others may miss.",
    "You are calm, wise and patient, and you hold back your anger well.",
    "You are gentle and imaginative, and you guide others safely to where they want to go.",
]

# Lords of two houses connected, where one of them is difficult. Same rule as LINK (rules.md §9), different meaning.
LINK_CARE: dict[str, dict[tuple[int, int], tuple[int, str]]] = {
    "career": {(8, 10): (-1, "Your career may take sudden turns. Keep your skills current and savings ready."), (10, 12): (0, "Work may take you far away, or happen behind the scenes."),
               (6, 10): (0, "Your career involves service, competition or problem-solving."), (3, 10): (0, "Communication, media or sales can shape your career.")},
    "money": {(2, 6): (-1, "Loans and family money can mix. Keep borrowing small."), (2, 8): (-1, "Savings can change suddenly, so an emergency fund matters."),
              (2, 12): (-1, "Savings and spending are tied together. Save first, then spend."), (11, 12): (-1, "Income tends to find a use quickly. Set aside a part on the first day."),
              (6, 11): (0, "You can earn through service, competition or solving problems."), (8, 11): (0, "Income may come in sudden or irregular amounts.")},
    "education": {(5, 6): (0, "Competitive exams suit you if you prepare steadily."), (5, 8): (0, "You are suited to research and deep subjects."),
                  (5, 12): (0, "Study far from home or in quiet places can suit you."), (4, 8): (-1, "Your schooling may have had breaks or changes. You catch up with focus."),
                  (3, 5): (0, "Writing, speaking and practice help you learn.")},
    "love": {(5, 6): (-1, "Small arguments can creep into love. Settle them the same day."), (5, 8): (-1, "Love can go through intense phases. Trust grows with honesty."),
             (5, 12): (0, "Distance or privacy may be part of your love life."), (3, 5): (0, "Messages and shared interests can start a bond.")},
    "marriage": {(6, 7): (-1, "Differences over daily matters are possible in marriage. Share duties clearly."), (7, 8): (-1, "Marriage may bring big adjustments. Be open about money and family."),
                 (7, 12): (0, "Distance, travel or a different place may be part of married life."), (3, 7): (0, "Good communication brings you and your partner together."),
                 (4, 7): (1, "Home comfort and partnership support each other."), (7, 10): (1, "Your partner and your career can support each other.")},
    "family": {(2, 6): (-1, "Money or duty can cause family friction. Clear agreements help."), (2, 8): (-1, "Family life may have ups and downs that bring you closer over time."),
               (2, 12): (0, "Family may live in different places."), (4, 6): (-1, "Peace at home needs a fair share of duties.")},
    "home": {(4, 6): (-1, "Read property papers and loan terms closely."), (4, 8): (-1, "You may change homes, or a property may need repair."),
             (4, 12): (0, "You may own or live in a home far from where you were born."), (3, 4): (0, "You may move house more than once, or live near siblings.")},
    "health": {(1, 8): (-1, "Your energy goes in waves. Rest before you are exhausted."),
               (1, 12): (-1, "You need more sleep and quiet than most people."), (6, 8): (0, "You recover well once you follow a routine.")},
    "travel": {(9, 10): (1, "Work and long journeys support each other."), (6, 12): (0, "Work or service may be the reason you go far."), (5, 12): (0, "Studies may take you far from home."),
               (8, 12): (0, "Moves may come suddenly.")},
    "character": {(1, 8): (0, "You are private, and you change deeply over the years."), (1, 12): (0, "You need time alone, and you give without telling others."),
                  (1, 6): (0, "You meet problems directly and like to be useful."), (1, 3): (1, "You are self-made and brave."), (1, 10): (1, "You are known for what you do.")},
    "parents": {(6, 9): (-1, "Views about duty or money may differ between you and your father."), (4, 8): (-1, "Your mother may have gone through big changes. Your support means a lot."),
                (4, 12): (0, "You may live away from your parents for some time."), (9, 12): (0, "Your father or a guide may be far away."), (8, 9): (0, "Support from elders can come late but at the right time.")},
    "friends": {(3, 6): (-1, "Rivalry with a sibling or colleague is possible. Keep it friendly."), (6, 11): (-1, "Lend money to friends only if you can do without it."),
                (3, 12): (0, "Siblings or close friends may live far away."), (8, 11): (0, "Your circle may change suddenly at times.")},
    "rivals": {(2, 6): (-1, "Borrowing can grow quietly. Review loans every few months."), (6, 7): (-1, "Put business and shared work in writing."),
               (1, 6): (0, "You take on challenges personally. Choose the ones that matter."), (6, 8): (1, "Difficulties tend to cancel each other out for you."), (6, 12): (1, "Rivals and debts lose their hold over time.")},
    "change": {(2, 8): (0, "Family money and sudden changes are linked. Keep papers in order."), (7, 8): (0, "Partnerships bring turning points."), (4, 8): (0, "Home and property can change unexpectedly."),
               (1, 8): (0, "You go through several new beginnings in life."), (8, 10): (0, "Turning points often come through work.")},
    "luck": {(6, 9): (0, "Luck comes through service."), (8, 9): (0, "Luck tends to come after a delay."), (3, 9): (0, "Your own effort and short trips open lucky doors.")},
}

# Crowded house: (area, text) by house. {n} is a number word.
CROWD: dict[int, tuple[str, str]] = {
    1: ("character", "{n} planets sit in your first house, so you leave a strong impression and life centres on your own choices."),
    2: ("money", "{n} planets sit in your house of savings and family, so money, food and family talk take up much of your attention."),
    3: ("friends", "{n} planets sit in your house of courage, so effort, communication and siblings are a big theme for you."),
    4: ("home", "{n} planets sit in your house of home, so property, mother and peace of mind are central in your life."),
    5: ("education", "{n} planets sit in your house of intelligence, so learning and creativity are central in your life."),
    6: ("rivals", "{n} planets sit in your house of competition, so you grow by solving problems and serving others."),
    7: ("marriage", "{n} planets sit in your house of partnership, so other people shape your life strongly."),
    8: ("change", "{n} planets sit in your house of change, so your life has deep turning points and strong recovery."),
    9: ("luck", "{n} planets sit in your house of luck, so faith, teachers and long journeys are a big theme."),
    10: ("career", "{n} planets sit in your house of career, so work and reputation take centre stage."),
    11: ("money", "{n} planets sit in your house of gains, so income, friends and wishes are a strong theme."),
    12: ("luck", "{n} planets sit in your house of faraway places and rest, so distance, giving and inner life matter to you."),
}
ELEMENT = {
    0: "Most of your planets are in fire signs. You act from enthusiasm and need goals that excite you.",
    1: "Most of your planets are in earth signs. You are practical and trust what you can see and build.",
    2: "Most of your planets are in air signs. You live through ideas, talk and people.",
    3: "Most of your planets are in water signs. You feel first and think later, and you sense moods quickly.",
}
QUALITY = {
    0: "Most of your planets are in moving signs. You like to start things and you adapt fast.",
    1: "Most of your planets are in fixed signs. You are steady and determined, and slow to change your mind.",
    2: "Most of your planets are in dual signs. You see both sides, and you can handle more than one role.",
}

# More yogas -> (area, tone, weight, text). Conditions in combos.py.
MORE: dict[str, tuple[str, int, float, str]] = {
    "Raja": ("career", 1, 6.4, "Your chart has a Raja yoga: effort and luck work together, which supports a rise in position."),
    "Raja weak": ("career", 0, 2.8, "Your chart has a Raja yoga, but its planets are under pressure. This is common, so the rise depends on time and effort."),
    "Dhana": ("money", 1, 6.2, "Your chart has a Dhana yoga, a pattern that supports building wealth over time."),
    "Dhana weak": ("money", 0, 2.8, "Your chart has a Dhana yoga, but its planets are under pressure. Wealth builds slowly and needs planning."),
    "Adhi": ("career", 1, 6.8, "Your chart has an Adhi yoga: helpful people and good sense support you in positions of trust."),
    "Amala": ("career", 1, 5.6, "Your chart has an Amala yoga: you are likely to be known for clean and helpful work."),
    "Saraswati": ("education", 1, 6.6, "Your chart has a Saraswati yoga: learning, speech and the arts are real gifts."),
    "Lakshmi": ("money", 1, 6.8, "Your chart has a Lakshmi yoga: luck supports comfort and prosperity."),
    "Sunapha": ("money", 1, 4.1, "Your chart has a Sunapha yoga: you build your own resources through your own effort."),
    "Anapha": ("character", 1, 4.1, "Your chart has an Anapha yoga: you have a pleasant presence and care about your good name."),
    "Durudhara": ("money", 1, 4.4, "Your chart has a Durudhara yoga: you have support on both sides, and you enjoy sharing what you have."),
    "Vesi": ("character", 0, 3.4, "Your chart has a Vesi yoga: you are truthful, even-minded and steady in effort."),
    "Vosi": ("character", 0, 3.4, "Your chart has a Vosi yoga: you are skilled, charitable and have a good memory."),
    "Ubhayachari": ("character", 1, 4.0, "Your chart has an Ubhayachari yoga: you express yourself well and carry responsibility with ease."),
    "Kalasarpa": ("character", 0, 2.6, "All seven planets lie on one side of Rahuvu and Ketuvu, which is popularly called Kalasarpa. It is not in the main classical text, so it carries little weight here."),
}
SWAP = {
    "maha": (1, "Your {a} and {b} houses exchange their lords, so {x} and {y} help each other."),
    "khala": (0, "Your {a} and {b} houses exchange their lords, so {x} and {y} are tied together, with ups and downs that depend on your effort."),
    "dainya": (0, "Your {a} and {b} houses exchange their lords, so {x} and {y} are tied together. Expect some lessons before gains."),
}
SWAP_AREA = {1: "character", 2: "money", 3: "friends", 4: "home", 5: "education", 6: "rivals", 7: "marriage", 8: "change", 9: "luck", 10: "career", 11: "money", 12: "travel"}
STABLE = "The planet that rules {x} keeps the same sign in the Navamsa chart, so what it gives tends to last."
BOTH_WAYS = {1: "Counted from your Moon as well as from your lagnam, {x} is supported. Two views agree.",
             -1: "Counted from your Moon as well as from your lagnam, {x} asks for patience. Two views agree."}

# ------------------------------------------------------------------ time
STAGE = {  # what a main period tends to be about, by its lord (rules.md §7)
    "Ravi": "A stage for confidence, responsibility and recognition.",
    "Chandrudu": "A stage for feelings, home, travel and the public.",
    "Kujudu": "A stage for action, courage, land and technical skill.",
    "Budhudu": "A stage for learning, business, communication and connections.",
    "Guruvu": "A stage for growth, wisdom, teaching and family.",
    "Shukrudu": "A stage for comfort, relationships, art and enjoyment.",
    "Shani": "A stage for hard work, discipline and lasting results.",
    "Rahuvu": "A stage for ambition, change, technology and new places.",
    "Ketuvu": "A stage for letting go, research and inner growth.",
}
RAHU_FROM_MOON = {
    1: "Rahuvu is over your birth Moon: thoughts can run fast. Keep life simple and check facts.",
    2: "Rahuvu asks for care with money and words now.",
    3: "Rahuvu supports bold effort, media and new contacts now.",
    4: "Rahuvu can unsettle home life now. Avoid rushed property decisions.",
    5: "Rahuvu brings new ideas now. Check them before you invest time or money.",
    6: "Rahuvu helps you get ahead of rivals and old problems now.",
    7: "Rahuvu brings new or unusual people now. Take time to know them.",
    8: "Rahuvu can bring surprises now. Keep savings and papers ready.",
    9: "Rahuvu makes you question beliefs now. Travel and study can help.",
    10: "Rahuvu can change your role at work now. Keep your work well documented.",
    11: "Rahuvu supports gains and new networks now.",
    12: "Rahuvu can raise spending and disturb sleep now. Protect your rest.",
}
SHANI_PHASE = {
    "elinati": ("Sade Sati (Elinati)", "More responsibility and slower results. Keep savings, rest well and avoid shortcuts. Many people build something lasting in this time."),
    "ardhashtama": ("Ardhashtama phase", "Home and work may both ask for patience. Avoid rushed moves."),
    "ashtama": ("Ashtama phase", "Go slowly with big changes and keep your routine steady."),
}
JOINT = "Guruvu and Shani both touch your {h} house now, which brings {x} into focus. This is a time to act on plans in this area."
YOGA_NOW = "{g} is part of a {y} yoga in your chart and its period is running, so this is a time when that yoga can show results."
PAST_TRANSIT = "{g} was moving through house {n} from your birth Moon, {tone} {x}."
