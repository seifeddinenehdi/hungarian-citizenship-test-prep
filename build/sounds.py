# letter, english hint, example word, meaning
ABC=[l.split('|') for l in '''a|dark and short, like o in British "hot"|alma|apple
á|long "aah"|ház|house
b|as in English|bolt|shop
c|"ts" as in cats|cukor|sugar
cs|"ch" as in church|csak|only
d|as in English|dátum|date
dz|"dz" as in adze, rare|edző|coach
dzs|"j" as in jam, rare|dzsem|jam
e|as in "bed"|ember|person
é|like French é, long|kéz|hand
f|as in English|férfi|man
g|always hard, as in "go"|gomb|button
gy|soft d, as in British "duty"|gyerek|child
h|as in English|híd|bridge
i|short "ee"|itt|here
í|long "ee"|író|writer
j|"y" as in yes|jó|good
k|as in English, no puff of air|kérem|please
l|as in English|levél|letter
ly|same as j: "y"|hely|place
m|as in English|ma|today
n|as in English|nap|day
ny|as in canyon|nyelv|language
o|short, pure "o"|bor|wine
ó|long "o", no glide|óra|hour, clock
ö|say e, round your lips|öt|five
ő|long ö|nő|woman
p|as in English, no puff of air|pénz|money
r|rolled with the tongue tip|régi|old
s|"sh" as in ship|só|salt
sz|"s" as in sun|szó|word
t|as in English, no puff of air|tó|lake
ty|soft t, as in British "tune"|tyúk|hen
u|short "oo"|utca|street
ú|long "oo"|út|road
ü|say ee, round your lips|ünnep|holiday
ű|long ü|tűz|fire
v|as in English|víz|water
z|as in zoo|zene|music
zs|as in pleasure|zseb|pocket'''.split('\n')]
PAIRS=[l.split('|') for l in '''só|salt|szó|word
kor|age, era|kór|disease
hal|fish|hall|he/she hears
szár|stem|zár|lock
kerek|round|kérek|I ask for
vagy|or|vágy|desire
örült|was glad|őrült|crazy
meg|and, plus|még|still, yet
kar|arm|kár|damage
szel|he/she slices|szél|wind
sok|many|csók|kiss
baj|trouble|báj|charm'''.split('\n')]
