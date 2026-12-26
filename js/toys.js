// Every toy that can appear on the belt. Its drawing, with the same id, is in art.js.
// `era` is roughly when it first became a popular present.
// Mostly everyday names, because the app is public. Hula Hoop and Frisbee are brand names, kept by choice.
// No copied logos or characters.
const T = (id, name, era, easy, hard) => ({ id, name, era, easy, hard });

export const TOYS = [
  // Before 1930
  T("teddy", "Teddy bear", "1900s", "Brown, cuddly and wearing a bow tie", "Named after an American president in the 1900s"),
  T("crayons", "Crayons", "1900s", "Colourful wax sticks for drawing", "Eight colours cost five cents in 1903"),
  T("train", "Train set", "1900s", "It chuffs along a track", "Electric ones ran round shop windows in the 1900s"),
  T("top", "Spinning top", "Before 1900", "Give it a twist and it whirls on its point", "An ancient toy that only balances while it's moving"),
  T("jack", "Jack-in-the-box", "Before 1900", "Turn the handle and somebody pops out", "A very old surprise, coiled up under his collar"),
  T("horse", "Rocking horse", "Before 1900", "Ride it back and forth without leaving the room", "A Victorian nursery favourite with a mane and curved runners"),
  T("soldier", "Tin soldier", "Before 1900", "Stands to attention in a red coat", "Made of metal, he marched in Victorian toy armies"),
  T("metalkit", "Metal building set", "1900s", "Metal strips with holes, joined by nuts and bolts", "Invented in Liverpool in 1901 for young engineers"),
  T("logs", "Linkin Logs", "1910s", "Stack these to build a little cabin", "Notched brown timber, designed by a famous architect's son"),
  T("yoyo", "Yo-yo", "1920s", "It goes down and up on a string", "Its name comes from the Philippines, and it was a 1920s craze"),
  T("pogo", "Pogo stick", "1920s", "Stand on it and bounce", "Two footrests, two handles and lots of bounce, from about 1920"),
  T("ragdoll", "Rag doll", "1910s", "A soft cloth friend with red woolly hair", "Stitched from fabric scraps, she starred in 1910s storybooks"),
  T("marbles", "Marbles", "Before 1900", "Little glass balls with swirls inside", "Played for keeps in playgrounds for centuries"),
  T("wagon", "Pull-along wagon", "1920s", "Red, with four wheels and a long handle", "Children hauled everything in this steel cart from the 1920s"),

  // 1930s to 1950s
  T("duck", "Rubber duck", "1940s", "Yellow, and loves bath time", "A 1940s floater that squeaks"),
  T("boardgame", "Board game", "1930s", "Roll the dice and move round the squares", "Buying pretend streets on one of these was a 1930s hit"),
  T("plane", "Model plane", "1930s", "It has wings and a propeller", "Balsa wood ones were built at 1930s kitchen tables"),
  T("sockmonkey", "Sock monkey", "1930s", "A cheeky animal made from something you wear", "Homemade in the 1930s, with a red heel for a mouth"),
  T("fireengine", "Toy fire engine", "1930s", "Red, with a ladder on top", "Pressed steel, and always ready for an emergency"),
  T("spring", "Spring", "1940s", "A coil that walks down stairs", "Invented by accident by a 1940s naval engineer"),
  T("bricks", "Building bricks", "1950s", "Plastic blocks with studs that click together", "Danish, and painful to step on"),
  T("potato", "Potato person", "1950s", "A vegetable with a face you can change", "The first toy advertised on American TV, in 1952"),
  T("car", "Toy car", "1950s", "Small enough for your pocket, with four wheels", "Sold in something like a matchbox in the 1950s"),
  T("hoop", "Hula Hoop", "1950s", "Spin it round your waist", "A round craze of 1958 that needs wiggly hips"),
  T("doll", "Fashion doll", "1950s", "A grown-up doll in a pink dress", "Launched in 1959 with a wardrobe of her own"),
  T("dough", "Modelling dough", "1950s", "Squash it, roll it, and put it back in the tub", "It began as something for cleaning wallpaper"),
  T("disc", "Frisbee", "1950s", "Throw it flat and it glides to a friend", "Named after a pie company in 1957, and dogs love it"),
  T("robot", "Tin robot", "1950s", "A boxy metal man with an aerial", "Wind-up space-age metal, from 1950s Japan"),

  // 1960s to 1980s
  T("sketch", "Doodle screen", "1960s", "Turn two knobs to draw, then shake to clear", "Aluminium powder makes the lines on this 1960s classic"),
  T("pegs", "Light-up pegs", "1960s", "Push in coloured pegs to make a glowing picture", "A bulb behind black paper made this shine in 1967"),
  T("troll", "Troll doll", "1960s", "Its bright hair stands straight up", "Carved by a Danish woodcutter before becoming a 1960s fad"),
  T("figure", "Action figure", "1960s", "A tough little hero with arms and legs that move", "Sold from 1964 to boys who'd never say they had dolls"),
  T("foamball", "Foam ball", "1960s", "A soft ball you can throw indoors", "So squashy it was sold as safe for lamps and windows"),
  T("hopper", "Space hopper", "1960s", "Sit on it, hold the ears and bounce", "An Italian idea: orange, rubber and grinning"),
  T("skateboard", "Skateboard", "1960s", "A board on four wheels for doing tricks", "Californian surfers wanted waves on the pavement"),
  T("skates", "Roller skates", "1970s", "Boots with wheels", "Worn at the disco in the 1970s, always in pairs"),
  T("memory", "Light memory game", "1970s", "Copy the pattern of four coloured lights", "Red, blue, green, yellow... repeat after me, since 1978"),
  T("console", "Retro games console", "1970s", "Plug it into the TV and grab the joystick", "Wood-effect plastic and cartridges, from 1977"),
  T("cube", "Colour cube", "1980s", "Twist it until every side matches", "Invented by a Hungarian professor, with 43 quintillion arrangements"),
  T("babydoll", "Sprout Kids", "1980s", "A chubby-cheeked doll in dungarees", "Shoppers fought over these in 1983, and each had its own papers"),
  T("truckrobot", "Truck robot", "1980s", "A robot that folds up into a truck", "More than one toy in one, from 1984"),
  T("pony", "Rainbow pony", "1980s", "Pastel, with a long mane to brush", "A 1980s stable favourite with a picture on its hip"),
  T("talkbear", "Talking bear", "1980s", "Blue and cuddly, and it says hello", "Its mouth moved along to a cassette in 1985"),
  T("handheld", "Handheld game", "1980s", "Grey, with a small green screen and two buttons", "It made falling blocks portable in 1989"),

  // 1990s to 2020s
  T("virtualpet", "Virtual pet", "1990s", "An egg-shaped keyring that wants feeding", "Teachers banned this beeping Japanese pet in the 1990s"),
  T("blaster", "Water blaster", "1990s", "Pump it up and soak your friends", "Invented by a NASA engineer, for hot days"),
  T("beanie", "Beanbag dog", "1990s", "A small floppy animal with a heart tag", "Collectors kept the tags on, hoping to get rich in the 1990s"),
  T("owlpet", "Furry chatterbox", "1990s", "It has big eyes, big ears and a beak, and won't stop talking", "It spoke its own language in 1998, even from the cupboard"),
  T("cards", "Monster cards", "1990s", "Collect them, swap them, battle with them", "Shiny ones ruled 1990s playgrounds, in packs from Japan"),
  T("scooter", "Micro scooter", "2000s", "Push with one foot, and hold the handlebars", "Folding aluminium, and hard on the ankles, from 2000"),
  T("robodog", "Robot dog", "2000s", "A metal pet that never needs feeding", "Man's best friend, with batteries, around 2000"),
  T("bighead", "Big-eyed doll", "2000s", "A doll with a huge head, big lips and chunky boots", "She arrived in 2001 with more attitude than her older rival"),
  T("dancemat", "Dance mat", "2000s", "Stamp on the arrows in time to the music", "An arcade game you could play in your socks"),
  T("loom", "Loom bands", "2010s", "Tiny rubber rings to weave into bracelets", "Everybody's wrist was covered in these around 2014"),
  T("drone", "Drone", "2010s", "It flies with four propellers", "Steered from the ground, often into a tree, since the 2010s"),
  T("spinner", "Fidget spinner", "2010s", "Three arms that whirl round your finger", "The pocket-sized craze of 2017"),
  T("slime", "Slime", "2010s", "Green, gooey and gets everywhere", "2010s children made it at home with glue"),
  T("popit", "Bubble popper", "2020s", "Push the rainbow bubbles, flip it over, do it again", "Silicone and never-ending, like reusable packing wrap"),
  T("squishy", "Squishy cushion", "2020s", "A round, very soft animal to hug", "Shaped like a marshmallow, and collected in the 2020s"),
  T("egg", "Hatching egg", "2010s", "Something is pecking its way out of the shell", "2016's must-have, and you didn't know what was inside"),
];
