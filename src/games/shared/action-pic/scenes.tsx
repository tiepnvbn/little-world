/** Every action picture, on a 320 × 320 card. Feet stand at y = 290. */
import type { ReactNode } from "react";
import { Person, type Leg } from "./people";
import {
  Bag, Ball, BananaPeel, Basin, Bin, Block, BrokenCup, Bubble, Candy, Car, Cat, Cookie, Cot, CrossDog, Door, Drum, FlowerBed, Frame, Gift, Heart, Flower, Laptop, Notes, Park, Phone,
  Rays, Room, Scribble, Shadow, Slide, Speed, Sponge, Teddy, ToyBox, Tree,
} from "./props";

const G = 290;

/** Sitting at the top of the slide, legs hanging down it. */
const SLIDING: [Leg, Leg] = [[[4, -24], [34, -30], [46, 2]], [[-4, -20], [24, -24], [34, 10]]];
const Slider = ({ who = "girl", x }: { who?: "girl" | "bob" | "curly"; x: number }) => (
  <Person who={who} x={x} y={156} s={0.82} flip face="joy" pose="sit" legs={SLIDING} front={[60, -112, 8]} back={[-56, -112, -8]} />
);

/** Legs tucked away, for someone behind a car door. */
const HIDDEN: [Leg, Leg] = [[[-8, -46], [-8, -44], [-8, -42]], [[8, -46], [8, -44], [8, -42]]];

const Desk = () => (
  <>
    <rect x={150} y={204} width={154} height={13} rx={6} fill="#B98056" />
    <path d="M164 217 V290 M290 217 V290" stroke="#A56B45" strokeWidth={11} strokeLinecap="round" />
  </>
);

export const SCENES: Record<string, () => ReactNode> = {
  // Bé sẽ làm gì?: the situations...
  fall: () => (
    <Park>
      <Shadow x={150} r={70} />
      <Person who="girl" x={134} y={G} face="cry" pose="sit" front={[24, -92, 8]} back={[-40, -4, -4]} />
      <rect x={166} y={236} width={17} height={9} rx={4} fill="#FF8D8D" transform="rotate(-20 174 240)" />
      <Rays x={196} y={226} r={24} />
      <ellipse cx={244} cy={288} rx={20} ry={13} fill="#9AA5B8" />
    </Park>
  ),
  broke: () => (
    <Room>
      <Shadow x={112} />
      <Person who="boy" x={112} y={G} face="o" tilt={6} front={[30, -112, 14]} back={[-30, -112, -14]} />
      <BrokenCup x={226} y={286} />
      <Rays x={226} y={250} />
    </Room>
  ),
  slide: () => (
    <Park>
      <Slide x={14} />
      <Slider x={144} />
      <Shadow x={252} />
      <Person who="boy" x={252} y={G} flip face="smile" front={[34, -104, 8]} />
    </Park>
  ),
  teddy: () => (
    <Room wall="#E9E3FF">
      <ellipse cx={160} cy={290} rx={142} ry={18} fill="#FFD9E4" />
      <Shadow x={90} />
      <Shadow x={228} />
      <Person who="boy" x={90} y={G} face="o" front={[34, -84, 8]} />
      <Person who="girl" x={230} y={G} flip face="smile" bothInFront front={[30, -66, 8]} back={[14, -52, 4]} hold={<Teddy x={2} y={-22} s={1.15} />} />
    </Room>
  ),
  crying: () => (
    <Park>
      <Shadow x={160} />
      <Person who="girl" x={160} y={G} face="cry" s={1.1} tilt={4} front={[34, -132, 12]} />
    </Park>
  ),
  "dad-working": () => (
    <Room window={null} wall="#DDF3EC">
      <Door x={24} />
      <Person who="dad" x={222} y={300} flip face="soft" tilt={6} bothInFront front={[20, -94, 6]} back={[-8, -94, -6]} />
      <Desk />
      <Laptop x={216} y={203} />
    </Room>
  ),
  "gran-gift": () => (
    <Room>
      <Shadow x={84} />
      <Shadow x={232} r={48} />
      <Person who="boy" x={84} y={G} face="o" front={[32, -78, 6]} />
      <Person who="gran" x={232} y={G} flip face="smile" front={[62, -112, 6]} hold={<Gift y={-20} />} />
    </Room>
  ),
  "wall-mess": () => (
    <Room window={null}>
      <Scribble x={204} y={84} />
      <Shadow x={130} />
      <Person who="boy" x={130} y={G} face="joy" reach={[202, 166, 8]} hold={<path d="M-4 5 L16 -11" stroke="#FF6B57" strokeWidth={9} strokeLinecap="round" />} />
    </Room>
  ),

  // ...and what the child could do.
  "help-up": () => (
    <Park>
      <Shadow x={92} r={62} />
      <Shadow x={236} />
      <Ball x={34} y={276} />
      <Person who="girl" x={82} y={G} face="smile" pose="sit" reach={[160, 204, 5]} back={[-28, -6, -4]} />
      <Person who="boy" x={248} y={G} flip face="joy" lean={-9} bothInFront pose="walk" reach={[164, 208, 4]} reachBack={[160, 199, 4]} />
    </Park>
  ),
  "laugh-at": () => (
    <Park>
      <Shadow x={92} r={62} />
      <Shadow x={240} />
      <Person who="girl" x={82} y={G} face="cry" pose="sit" front={[24, -92, 8]} back={[-28, -6, -4]} />
      <Person who="boy" x={244} y={G} flip face="joy" lean={-6} front={[66, -104, 4]} back={[8, -66, -14]} bothInFront />
      <Bubble x={226} y={42} w={122} en="Ha ha!" tail={1}>
        Ha ha!
      </Bubble>
    </Park>
  ),
  "say-sorry": () => (
    <Room window={null}>
      <Shadow x={86} />
      <Shadow x={222} r={48} />
      <Person who="boy" x={86} y={G} face="sad" lean={8} bothInFront front={[8, -64, 10]} back={[14, -62, -10]} />
      <Person who="mum" x={214} y={G} flip face="soft" tilt={6} reach={[116, 206, 8]} />
      <BrokenCup x={276} y={296} />
      <Bubble x={78} y={52} w={124} en="Sorry">
        Xin lỗi
      </Bubble>
    </Room>
  ),
  "hide-it": () => (
    <Room window={228}>
      <Shadow x={170} />
      <BrokenCup x={104} y={240} puddle={false} />
      <Person who="boy" x={170} y={G} face="worried" tilt={-4} front={[-10, -62, 12]} back={[-56, -62, -4]} />
      <path d="M60 150 l-14 -8 M72 134 l-8 -14 M54 170 h-16" stroke="#8FA3BF" strokeWidth={5} strokeLinecap="round" />
    </Room>
  ),
  "wait-turn": () => (
    <Park>
      <Slide x={-14} />
      <Slider x={116} />
      <Shadow x={196} r={34} />
      <Shadow x={274} r={34} />
      <Person who="curly" x={274} y={G} s={0.84} flip face="smile" />
      <Person who="boy" x={196} y={G} s={0.84} flip face="smile" />
    </Park>
  ),
  push: () => (
    <Park>
      <Slide x={-14} />
      <Shadow x={160} r={36} />
      <Shadow x={262} r={36} />
      <Person who="girl" x={158} y={G} s={0.9} flip face="o" lean={26} pose="walk" front={[52, -92, 6]} back={[36, -112, -6]} />
      <Person who="boy" x={266} y={G} s={0.9} flip face="angry" lean={16} pose="walk" bothInFront reach={[176, 210, 4]} reachBack={[174, 224, 4]} />
      <Rays x={186} y={198} r={10} color="#F04444" />
    </Park>
  ),

  "ask-borrow": () => (
    <Room wall="#E9E3FF" window={null}>
      <ellipse cx={160} cy={290} rx={142} ry={18} fill="#FFD9E4" />
      <Shadow x={90} />
      <Shadow x={228} />
      <Person who="boy" x={90} y={G} face="smile" bothInFront front={[48, -76, 8]} back={[36, -70, 8]} />
      <Person who="girl" x={230} y={G} flip face="smile" bothInFront front={[30, -66, 8]} back={[14, -52, 4]} hold={<Teddy x={2} y={-22} s={1.15} />} />
      <Bubble x={92} y={48} w={64}>
        ?
      </Bubble>
    </Room>
  ),
  grab: () => (
    <Room wall="#E9E3FF" window={null}>
      <ellipse cx={160} cy={290} rx={142} ry={18} fill="#FFD9E4" />
      <Shadow x={78} />
      <Shadow x={246} />
      <Teddy x={164} y={204} s={1.15} r={-14} />
      <Person who="girl" x={250} y={G} flip face="cry" lean={6} bothInFront reach={[186, 214, 4]} reachBack={[184, 228, 4]} />
      <Person who="boy" x={74} y={G} face="angry" lean={-12} pose="walk" bothInFront reach={[144, 212, 4]} reachBack={[146, 226, 4]} />
      <Rays x={164} y={166} color="#F04444" />
    </Room>
  ),

  hug: () => (
    <Park>
      <Shadow x={160} r={64} />
      <Person who="girl" x={196} y={G} flip face="hug" tilt={6} back={[10, -90, 0]} front={[36, -84, 0]} />
      <Person who="boy" x={126} y={G} face="hug" tilt={6} back={[30, -84, 0]} reach={[208, 206, 6]} />
      <Heart x={160} y={62} s={1.7} />
      <Heart x={190} y={42} s={0.9} />
    </Park>
  ),
  "walk-away": () => (
    <Park>
      <Shadow x={84} />
      <Shadow x={246} />
      <Person who="girl" x={84} y={G} face="cry" tilt={4} front={[34, -132, 12]} />
      <Person who="boy" x={250} y={G} face="quiet" pose="walk" front={[30, -62, 6]} back={[-32, -62, -6]} />
      <Speed x={194} y={200} />
    </Park>
  ),
  knock: () => (
    <Room window={null} wall="#DDF3EC">
      <Door x={196} />
      <Shadow x={112} />
      <Person who="boy" x={112} y={G} face="smile" front={[74, -112, 10]} />
      <Rays x={200} y={168} r={24} />
    </Room>
  ),
  "run-in": () => (
    <Room window={null} wall="#DDF3EC">
      <Door x={196} open />
      <Shadow x={150} />
      <Person who="boy" x={148} y={G - 4} face="joy" lean={14} pose="run" front={[56, -92, 10]} back={[-46, -84, -12]} />
      <Speed x={74} y={186} />
    </Room>
  ),
  "say-thanks": () => (
    <Room window={null}>
      <Shadow x={92} />
      <Shadow x={238} r={48} />
      <Person who="boy" x={92} y={G} face="joy" bothInFront front={[34, -62, 8]} back={[-2, -60, -8]} />
      <Gift x={110} y={216} s={0.95} />
      <Person who="gran" x={240} y={G} flip face="smile" tilt={6} front={[42, -118, 10]} />
      <Heart x={170} y={96} s={1.5} />
      <Bubble x={88} y={44} w={146} en="Thank you">
        Cảm ơn
      </Bubble>
    </Room>
  ),
  "say-nothing": () => (
    <Room window={null}>
      <Shadow x={92} />
      <Shadow x={238} r={48} />
      <Person who="boy" x={92} y={G} flip face="quiet" bothInFront front={[34, -62, 8]} back={[-2, -60, -8]} />
      <Gift x={74} y={216} s={0.95} />
      <Person who="gran" x={240} y={G} flip face="sad" tilt={6} />
      <Bubble x={92} y={48} w={78}>
        ...
      </Bubble>
    </Room>
  ),
  "wipe-wall": () => (
    <Room window={null}>
      <Scribble x={196} y={92} wiped />
      <Shadow x={124} />
      <Person who="boy" x={124} y={G} face="smile" reach={[208, 156, 8]} hold={<Sponge />} />
      <path d="M282 88 v18 M273 97 h18 M264 64 v12 M258 70 h12" stroke="#FFC22E" strokeWidth={5} strokeLinecap="round" />
    </Room>
  ),
  "run-off": () => (
    <Room window={null}>
      <Scribble x={218} y={90} />
      <Shadow x={116} />
      <Person who="boy" x={116} y={G - 4} flip face="joy" lean={14} pose="run" front={[56, -92, 10]} back={[-46, -84, -12]} />
      <Speed x={190} y={190} flip />
    </Room>
  ),

  // Rubbish.
  "banana-done": () => (
    <Park>
      <Shadow x={122} />
      <Shadow x={246} r={34} />
      <Bin x={246} y={G} />
      <Person who="boy" x={122} y={G} face="soft" front={[42, -92, 8]} hold={<BananaPeel y={-4} s={0.8} />} />
      <Bubble x={122} y={48} w={64}>
        ?
      </Bubble>
    </Park>
  ),
  "use-bin": () => (
    <Park>
      <Shadow x={106} />
      <Shadow x={222} r={34} />
      <Bin x={222} y={G} />
      <Person who="boy" x={106} y={G} face="smile" front={[104, -128, 8]} hold={<BananaPeel y={6} s={0.85} />} />
      <Heart x={274} y={120} s={1.4} />
    </Park>
  ),
  "drop-peel": () => (
    <Park>
      <Shadow x={196} />
      <Shadow x={278} r={26} />
      <g transform="translate(278 290) scale(0.75)">
        <Bin x={0} y={0} />
      </g>
      <Person who="boy" x={190} y={G} flip face="quiet" front={[48, -72, 8]} back={[-26, -46, -5]} />
      <BananaPeel x={92} y={280} s={1.15} />
      <path d="M126 220 Q106 226 98 246" stroke="#8FA3BF" strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray="2 10" />
      <Rays x={92} y={252} color="#F04444" />
    </Park>
  ),

  // Tidying up.
  "toys-out": () => (
    <Room window={228}>
      <Shadow x={92} />
      <Person who="boy" x={92} y={G} face="o" />
      <Teddy x={160} y={262} s={1} r={-16} />
      <Ball x={204} y={294} />
      <Block x={132} y={302} color="#8F7BF0" r={14} />
      <Block x={36} y={302} color="#4CC38A" r={-12} />
      <Block x={286} y={300} color="#FF6B57" r={20} />
      <ToyBox x={250} y={270} />
    </Room>
  ),
  "put-away": () => (
    <Room window={228}>
      <Shadow x={96} />
      <ToyBox x={226} y={G} full />
      <Person who="boy" x={96} y={G} face="joy" front={[72, -112, 8]} hold={<Block x={0} y={-10} color="#8F7BF0" />} />
    </Room>
  ),
  "leave-toys": () => (
    <Room window={228}>
      <Shadow x={92} />
      <Person who="boy" x={92} y={G} flip face="quiet" pose="walk" front={[30, -62, 6]} back={[-32, -62, -6]} />
      <Speed x={150} y={196} flip />
      <Teddy x={194} y={256} s={1} r={-20} />
      <Ball x={244} y={294} />
      <Block x={286} y={270} color="#4CC38A" r={20} />
      <Block x={166} y={302} color="#8F7BF0" r={14} />
      <Block x={210} y={304} color="#FF6B57" r={-10} />
    </Room>
  ),

  // Sharing a treat.
  "two-cookies": () => (
    <Park>
      <Shadow x={90} />
      <Shadow x={236} />
      <Person who="boy" x={90} y={G} face="soft" front={[38, -92, 8]} back={[-38, -92, -8]} hold={<Cookie y={-14} />} />
      <Cookie x={52} y={184} />
      <Person who="girl" x={236} y={G} flip face="o" />
    </Park>
  ),
  "share-cookie": () => (
    <Park>
      <Shadow x={88} />
      <Shadow x={238} />
      <Person who="girl" x={240} y={G} flip face="joy" front={[52, -84, 6]} />
      <Person who="boy" x={88} y={G} face="joy" front={[74, -92, 6]} back={[-38, -92, -8]} hold={<Cookie y={-15} />} />
      <Cookie x={50} y={184} />
      <Heart x={164} y={112} s={1.6} />
    </Park>
  ),
  "eat-all": () => (
    <Park>
      <Shadow x={90} />
      <Shadow x={236} />
      <Person who="boy" x={90} y={G} flip face="joy" front={[34, -104, 14]} back={[-36, -84, -8]} hold={<Cookie y={-8} />} />
      <Cookie x={126} y={194} />
      <Person who="girl" x={236} y={G} flip face="cry" />
    </Park>
  ),

  // Grandma comes to visit.
  "gran-door": () => (
    <Room window={null}>
      <Door x={196} open />
      <Shadow x={84} />
      <Shadow x={244} r={46} />
      <Person who="gran" x={244} y={G} flip face="smile" front={[34, -148, 10]} />
      <Person who="boy" x={84} y={G} face="o" />
    </Room>
  ),
  "say-hello": () => (
    <Room window={null}>
      <Shadow x={92} />
      <Shadow x={236} r={48} />
      <Person who="gran" x={238} y={G} flip face="smile" tilt={6} front={[42, -112, 8]} />
      <Person who="boy" x={92} y={G} face="joy" front={[44, -132, 10]} />
      <Bubble x={90} y={44} w={118} en="Hello">
        Chào bà
      </Bubble>
      <Heart x={176} y={106} s={1.4} />
    </Room>
  ),
  "turn-away": () => (
    <Room window={null}>
      <Shadow x={86} />
      <Shadow x={238} r={48} />
      <Person who="gran" x={240} y={G} flip face="sad" front={[36, -140, 10]} />
      <Person who="boy" x={86} y={G} flip face="quiet" pose="walk" front={[22, -66, 6]} back={[-30, -64, -6]} />
    </Room>
  ),

  // The baby is asleep.
  "baby-asleep": () => (
    <Room window={28} wall="#E3E9FF">
      <Shadow x={262} r={34} />
      <Cot x={112} y={G} />
      <Person who="boy" x={264} y={G} s={0.95} flip face="soft" />
      <text x={104} y={176} fontSize={34} fontWeight={900} fill="#7D8AA0" fontFamily="inherit">
        zZ
      </text>
    </Room>
  ),
  tiptoe: () => (
    <Room window={28} wall="#E3E9FF">
      <Shadow x={258} r={34} />
      <Cot x={112} y={G} />
      <Person who="boy" x={258} y={G - 6} s={0.95} face="soft" pose="walk" front={[20, -112, 14]} back={[-34, -76, -8]} />
      <text x={104} y={176} fontSize={34} fontWeight={900} fill="#7D8AA0" fontFamily="inherit">
        zZ
      </text>
    </Room>
  ),
  "bang-drum": () => (
    <Room window={null} wall="#E3E9FF">
      <Cot x={98} y={G - 14} awake />
      <Shadow x={262} r={40} />
      <Person who="boy" x={272} y={G} s={0.95} flip face="joy" front={[52, -96, 10]} back={[20, -118, -8]} bothInFront />
      <Drum x={216} y={298} />
      <path d="M224 198 L206 232 M250 176 L228 226" stroke="#8F5A38" strokeWidth={6} strokeLinecap="round" />
      <Notes x={186} y={150} />
      <Notes x={140} y={104} />
      <Rays x={200} y={218} r={-24} color="#F04444" />
    </Room>
  ),

  // The cat.
  "cat-sitting": () => (
    <Room>
      <Shadow x={92} />
      <Shadow x={222} r={46} />
      <Person who="boy" x={92} y={G} face="soft" />
      <Cat x={226} y={G} />
    </Room>
  ),
  "stroke-cat": () => (
    <Room>
      <Shadow x={104} />
      <Shadow x={222} r={46} />
      <Cat x={226} y={G} />
      <Person who="boy" x={104} y={G} face="smile" lean={8} reach={[214, 182, 10]} />
      <Heart x={262} y={138} s={1.5} />
      <Heart x={284} y={112} s={0.9} />
    </Room>
  ),
  "pull-tail": () => (
    <Room>
      <Shadow x={86} />
      <Shadow x={230} r={46} />
      <Cat x={234} y={G} cross />
      <Person who="boy" x={84} y={G} face="angry" lean={-8} pose="walk" bothInFront reach={[158, 248, 6]} reachBack={[152, 244, 4]} />
      <Rays x={236} y={156} color="#F04444" />
    </Room>
  ),

  // Flowers in the park.
  "flower-bed": () => (
    <Park>
      <Shadow x={82} />
      <Person who="boy" x={82} y={G} face="o" />
      <FlowerBed x={176} y={G} />
    </Park>
  ),
  "look-flowers": () => (
    <Park>
      <Shadow x={92} />
      <FlowerBed x={176} y={G} />
      <Person who="boy" x={92} y={G} face="joy" lean={12} bothInFront front={[-8, -58, 8]} back={[-12, -60, -10]} />
      <Heart x={214} y={164} s={1.4} />
    </Park>
  ),
  "pick-flowers": () => (
    <Park>
      <Shadow x={92} />
      <ellipse cx={226} cy={G} rx={78} ry={13} fill="#8A5A3C" />
      <Flower x={234} y={G} color="#FFB52E" stem={48} />
      <path d="M172 290 v-14 M202 292 v-12" stroke="#4AA853" strokeWidth={5} strokeLinecap="round" />
      <Flower x={276} y={292} color="#FF6B57" stem={58} />
      <Person
        who="boy"
        x={92}
        y={G}
        face="smile"
        front={[54, -100, 8]}
        hold={
          <>
            <Flower x={-4} y={12} color="#FF7FA3" stem={42} />
            <Flower x={12} y={12} color="#8F7BF0" stem={34} />
          </>
        }
      />
      <Rays x={186} y={262} color="#F04444" />
    </Park>
  ),

  // Heavy bags.
  "gran-bags": () => (
    <Park>
      <Shadow x={74} />
      <Shadow x={226} r={56} />
      <Person who="boy" x={74} y={G} face="o" />
      <Bag x={182} y={208} />
      <Person who="gran" x={226} y={G} flip face="worried" front={[44, -78, 4]} back={[-44, -78, -4]} hold={null} />
      <Bag x={270} y={208} color="#FFB52E" />
    </Park>
  ),
  "help-bag": () => (
    <Park>
      <Shadow x={92} />
      <Shadow x={222} r={56} />
      <Bag x={136} y={222} s={0.78} />
      <Person who="boy" x={92} y={G} face="joy" front={[44, -60, 4]} />
      <Person who="gran" x={216} y={G} face="smile" front={[46, -78, 4]} />
      <Bag x={262} y={208} color="#FFB52E" />
      <Heart x={156} y={104} s={1.5} />
    </Park>
  ),
  "run-past": () => (
    <Park>
      <Shadow x={84} />
      <Shadow x={234} r={56} />
      <Person who="boy" x={84} y={G - 4} flip face="joy" lean={14} pose="run" front={[56, -92, 10]} back={[-46, -84, -12]} />
      <Speed x={136} y={170} flip />
      <Bag x={196} y={212} s={0.95} />
      <Person who="gran" x={238} y={G} flip face="sad" front={[42, -76, 4]} back={[-40, -76, -4]} />
      <Bag x={278} y={212} s={0.95} color="#FFB52E" />
    </Park>
  ),

  // Bumping into a friend.
  bump: () => (
    <Park>
      <Shadow x={110} />
      <Shadow x={216} />
      <Person who="boy" x={110} y={G} face="o" lean={16} pose="run" front={[50, -100, 8]} back={[-46, -84, -12]} />
      <Person who="girl" x={222} y={G} flip face="o" lean={-14} front={[34, -112, 10]} back={[-40, -96, -8]} />
      <Rays x={172} y={98} color="#F04444" />
    </Park>
  ),
  "sorry-friend": () => (
    <Park>
      <Shadow x={92} />
      <Shadow x={232} />
      <Person who="boy" x={92} y={G} face="sad" lean={10} reach={[196, 214, 6]} />
      <Person who="girl" x={236} y={G} flip face="soft" />
      <Bubble x={84} y={52} w={124} en="Sorry">
        Xin lỗi
      </Bubble>
    </Park>
  ),
  "run-from": () => (
    <Park>
      <Shadow x={84} />
      <Shadow x={236} r={62} />
      <Person who="boy" x={84} y={G - 4} flip face="joy" lean={14} pose="run" front={[56, -92, 10]} back={[-46, -84, -12]} />
      <Speed x={138} y={186} flip />
      <Person who="girl" x={250} y={G} flip face="cry" pose="sit" front={[24, -92, 8]} back={[-28, -6, -4]} />
    </Park>
  ),

  // A new friend.
  "new-friend": () => (
    <Park>
      <Shadow x={82} />
      <Shadow x={250} />
      <Person who="boy" x={82} y={G} face="smile" front={[34, -78, 8]} hold={<Ball x={4} y={-14} r={18} />} />
      <Person who="curly" x={250} y={G} s={0.95} flip face="sad" bothInFront front={[4, -58, 8]} back={[2, -56, -8]} />
    </Park>
  ),
  invite: () => (
    <Park>
      <Shadow x={90} />
      <Shadow x={236} />
      <Ball x={162} y={274} r={18} />
      <Person who="boy" x={90} y={G} face="joy" front={[62, -100, 6]} />
      <Person who="curly" x={236} y={G} flip face="joy" front={[52, -100, 6]} />
      <Heart x={164} y={118} s={1.6} />
    </Park>
  ),
  "play-alone": () => (
    <Park>
      <Shadow x={92} />
      <Shadow x={256} />
      <Ball x={42} y={268} r={18} />
      <Person who="boy" x={96} y={G} flip face="quiet" front={[34, -70, 6]} />
      <Person who="curly" x={254} y={G} s={0.95} flip face="cry" />
    </Park>
  ),

  // The tap.
  "hands-clean": () => (
    <Room window={null} wall="#DDF3FF">
      <Shadow x={92} />
      <Basin x={226} y={G} />
      <path d="M216 154 V196" stroke="#4DB8F0" strokeWidth={12} strokeLinecap="round" />
      <Person who="boy" x={92} y={G} face="joy" front={[42, -112, 8]} back={[20, -118, -8]} bothInFront />
      <path d="M150 128 v16 M142 136 h16 M56 132 v12 M50 138 h12" stroke="#FFC22E" strokeWidth={5} strokeLinecap="round" />
    </Room>
  ),
  "tap-off": () => (
    <Room window={null} wall="#DDF3FF">
      <Shadow x={106} />
      <Basin x={214} y={G} />
      <Person who="boy" x={106} y={G} face="smile" reach={[224, 126, 8]} />
      <path d="M270 92 v18 M261 101 h18" stroke="#FFC22E" strokeWidth={5} strokeLinecap="round" />
    </Room>
  ),
  "tap-on": () => (
    <Room window={null} wall="#DDF3FF">
      <Shadow x={78} />
      <Basin x={226} y={G} on />
      <Person who="boy" x={78} y={G} flip face="quiet" pose="walk" front={[30, -62, 6]} back={[-32, -62, -6]} />
      <Rays x={250} y={104} color="#F04444" />
    </Room>
  ),

  // Mum is on the phone.
  "mum-phone": () => (
    <Room>
      <Shadow x={92} />
      <Shadow x={228} r={48} />
      <Person who="boy" x={92} y={G} face="o" front={[36, -92, 8]} />
      <Person who="mum" x={228} y={G} flip face="soft" back={[-46, -178, -14]} bothInFront />
      <g transform="translate(276 110)">
        <Phone />
      </g>
    </Room>
  ),
  "wait-mum": () => (
    <Room window={null}>
      <Shadow x={92} r={60} />
      <Shadow x={238} r={48} />
      <Person who="boy" x={84} y={G} face="smile" pose="sit" front={[34, -46, 6]} back={[20, -44, -4]} hold={<Teddy x={6} y={-16} s={0.95} />} />
      <Person who="mum" x={236} y={G} flip face="smile" back={[-46, -178, -14]} bothInFront />
      <g transform="translate(284 110)">
        <Phone />
      </g>
      <Heart x={158} y={128} s={1.4} />
    </Room>
  ),
  shout: () => (
    <Room window={null}>
      <Shadow x={92} />
      <Shadow x={238} r={48} />
      <Person who="boy" x={92} y={G} face="o" front={[46, -112, 8]} back={[-46, -112, -8]} />
      <Person who="mum" x={240} y={G} flip face="worried" back={[-46, -178, -14]} bothInFront />
      <g transform="translate(288 110)">
        <Phone />
      </g>
      <path d="M146 148 L166 138 M150 170 H174 M146 192 L166 202" stroke="#F04444" strokeWidth={7} strokeLinecap="round" />
    </Room>
  ),

  // Bé có nên...? (safety and kind habits)
  share: () => (
    <Room wall="#E9E3FF">
      <ellipse cx={160} cy={290} rx={142} ry={18} fill="#FFD9E4" />
      <Shadow x={86} />
      <Shadow x={234} />
      <Teddy x={160} y={206} s={1.15} />
      <Person who="curly" x={86} y={G} face="joy" reach={[142, 222, 6]} />
      <Person who="bob" x={234} y={G} flip face="smile" reach={[179, 222, 6]} />
      <Heart x={160} y={124} s={1.6} />
      <Heart x={186} y={104} s={0.8} />
    </Room>
  ),
  "take-turns": () => (
    <Park>
      <Slide x={14} />
      <Slider who="bob" x={144} />
      <Shadow x={254} />
      <Person who="curly" x={254} y={G} flip face="smile" />
    </Park>
  ),
  sorry: () => (
    <Park>
      <Shadow x={88} />
      <Shadow x={234} />
      <Person who="curly" x={88} y={G} face="sad" lean={10} front={[50, -84, 8]} />
      <Person who="bob" x={236} y={G} flip face="cry" front={[32, -130, 12]} />
      <Bubble x={84} y={56} w={124} en="Sorry">
        Xin lỗi
      </Bubble>
    </Park>
  ),
  "stranger-candy": () => (
    <Park>
      <Shadow x={78} />
      <Shadow x={232} r={48} />
      <Person who="curly" x={78} y={G} face="worried" lean={-4} />
      <Person who="stranger" x={236} y={G} flip face="soft" lean={6} front={[78, -112, 6]} hold={<Candy />} />
      <text x={96} y={78} fontSize={50} fontWeight={900} fill="#F04444" textAnchor="middle" fontFamily="inherit">
        ?
      </text>
    </Park>
  ),
  "car-window": () => (
    <Frame sky="#D8F1FF">
      <path d="M0 176 Q90 150 170 172 T320 164 V320 H0Z" fill="#C4ECB4" />
      <Tree x={286} y={196} s={0.9} />
      <rect y={232} width={320} height={88} fill="#7D8AA0" />
      <path d="M10 304 h50 M100 304 h50 M190 304 h50 M280 304 h50" stroke="#FFFFFF" strokeWidth={7} />
      <path d="M40 172 Q50 66 104 66 H196 Q240 66 260 172Z" fill="#FF6B57" />
      <path d="M66 166 Q74 88 110 88 H190 Q218 88 232 166Z" fill="#CDEEFF" />
      <Person who="curly" x={136} y={264} s={0.92} face="joy" legs={HIDDEN} reach={[262, 128, 8]} />
      <rect x={14} y={164} width={280} height={96} rx={36} fill="#FF6B57" />
      <path d="M14 220 H294 Q294 260 258 260 H50 Q14 260 14 220Z" fill="#E85240" />
      <circle cx={280} cy={204} r={11} fill="#FFE169" />
      <path d="M190 184 h26" stroke="#E85240" strokeWidth={7} strokeLinecap="round" />
      {[82, 228].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={262} r={32} fill="#3F4A5E" />
          <circle cx={cx} cy={262} r={14} fill="#E6EBF2" />
        </g>
      ))}
      <Rays x={278} y={114} r={40} color="#F04444" />
    </Frame>
  ),
  "learn-phone": () => (
    <Room window={null}>
      <Shadow x={96} />
      <rect x={178} y={52} width={112} height={188} rx={20} fill="#3F4A5E" />
      <rect x={188} y={68} width={92} height={156} rx={8} fill="#DDF3FF" />
      <svg x={188} y={68} width={92} height={96} viewBox="0 0 92 96">
        <Person who="mum" x={46} y={214} s={0.78} face="smile" />
      </svg>
      <rect x={188} y={164} width={92} height={30} fill="#FFFFFF" />
      <text x={234} y={187} fontSize={22} fontWeight={800} textAnchor="middle" fill="#2F3E56" fontFamily="inherit">
        09...
      </text>
      <circle cx={234} cy={209} r={11} fill="#4CC38A" />
      <Person who="curly" x={96} y={G} face="smile" reach={[186, 192, 8]} />
    </Room>
  ),
  "deep-water": () => (
    <Frame sky="#D8F1FF">
      <circle cx={270} cy={52} r={24} fill="#FFD23F" />
      <rect y={196} width={320} height={124} fill="#3FA9F5" />
      <path d="M0 196 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V210 H0Z" fill="#8FD3F7" />
      <path d="M170 262 q16 -10 32 0 t32 0 M220 294 q16 -10 32 0 t32 0" stroke="#1F7FCB" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M0 214 H112 Q136 216 142 250 L158 320 H0Z" fill="#FFE3A3" />
      <path d="M0 214 H112 Q124 214 130 226 H0Z" fill="#FFEFC6" />
      <Person who="curly" x={96} y={226} s={0.92} face="joy" lean={8} legs={[[[-8, -46], [-14, -26], [-20, -8]], [[8, -46], [34, -44], [48, -14]]]} front={[54, -92, 6]} back={[-40, -104, -8]} />
      <Rays x={176} y={184} r={16} color="#F04444" />
    </Frame>
  ),
  "ball-road": () => (
    <Frame sky="#D8F1FF">
      <path d="M0 130 Q90 104 170 126 T320 118 V200 H0Z" fill="#C4ECB4" />
      <Tree x={36} y={156} s={0.9} />
      <rect y={152} width={320} height={16} fill="#E6E1DA" />
      <rect y={166} width={320} height={120} fill="#7D8AA0" />
      <path d="M12 226 h42 M92 226 h42 M172 226 h42 M252 226 h42" stroke="#FFFFFF" strokeWidth={8} />
      <rect y={284} width={320} height={36} fill="#E6E1DA" />
      <Car x={244} y={214} s={1.05} />
      <Rays x={196} y={172} r={-35} color="#F04444" />
      <Shadow x={92} y={300} />
      <Ball x={186} y={272} />
      <Person who="curly" x={88} y={296} s={0.95} face="joy" lean={18} pose="run" reach={[162, 258, 6]} back={[-46, -86, -12]} />
    </Frame>
  ),
  "tease-dog": () => (
    <Park>
      <Shadow x={78} />
      <Shadow x={246} r={56} />
      <CrossDog x={242} y={G} />
      <Person who="curly" x={76} y={G} face="joy" front={[66, -76, 6]} hold={<path d="M-10 4 L34 -10" stroke="#8F5A38" strokeWidth={7} strokeLinecap="round" />} />
      <Rays x={196} y={156} r={-14} color="#F04444" />
    </Park>
  ),
  "hit-friend": () => (
    <Park>
      <Shadow x={90} />
      <Shadow x={240} />
      <Person who="bob" x={242} y={G} flip face="cry" lean={-10} front={[34, -112, 10]} />
      <Person who="curly" x={86} y={G} face="angry" lean={12} pose="walk" front={[92, -98, 4]} back={[-36, -76, -10]} />
      <Rays x={188} y={176} color="#F04444" />
    </Park>
  ),
  "tv-close": () => (
    <Room window={24}>
      <Shadow x={150} r={64} />
      <rect x={210} y={256} width={100} height={36} rx={8} fill="#B98056" />
      <rect x={250} y={236} width={20} height={22} fill="#3A4152" />
      <rect x={204} y={132} width={112} height={110} rx={14} fill="#3A4152" />
      <rect x={213} y={141} width={94} height={92} rx={7} fill="#8FE0F7" />
      <circle cx={260} cy={180} r={20} fill="#FFD23F" />
      <path d="M213 233 V214 Q240 194 262 212 T307 208 V233Z" fill="#7CCF8A" />
      <path d="M200 160 l-14 -6 M198 184 h-16 M200 208 l-14 6" stroke="#FFC22E" strokeWidth={6} strokeLinecap="round" />
      <Person who="curly" x={132} y={G} face="o" lean={8} pose="sit" front={[34, -28, 6]} back={[-28, -6, -4]} />
    </Room>
  ),
  "cross-hand": () => (
    <Frame sky="#D8F1FF">
      <path d="M0 196 H320 V226 H0Z" fill="#C4ECB4" />
      <Tree x={24} y={214} s={0.8} />
      <Tree x={296} y={212} s={0.75} />
      <rect y={210} width={320} height={18} fill="#E6E1DA" />
      <rect y={226} width={320} height={94} fill="#7D8AA0" />
      {[8, 72, 136, 200, 264].map((x) => (
        <path key={x} d={`M${x + 10} 236 h34 l-8 74 h-40z`} fill="#FFFFFF" />
      ))}
      <rect x={267} y={120} width={7} height={108} rx={3} fill="#5B6880" />
      <rect x={255} y={66} width={30} height={62} rx={11} fill="#3F4A5E" />
      <circle cx={270} cy={83} r={9} fill="#6D5560" />
      <circle cx={270} cy={110} r={10} fill="#4ADE80" />
      <Shadow x={118} y={296} r={46} />
      <Shadow x={204} y={296} r={36} />
      <Person who="mum" x={112} y={294} face="smile" pose="walk" reach={[164, 214, 6]} />
      <Person who="curly" x={206} y={294} s={0.86} face="joy" pose="walk" front={[44, -118, 8]} reachBack={[165, 217, 4]} />
    </Frame>
  ),
  "climb-rail": () => (
    <Frame sky="#D8F1FF">
      <path d="M56 320 V304 Q200 268 320 284 V320Z" fill="#C4ECB4" />
      <Tree x={236} y={310} s={0.5} />
      <Tree x={286} y={312} s={0.55} />
      <rect width={56} height={320} fill="#FFD9A8" />
      <rect y={262} width={214} height={20} rx={6} fill="#B7C0D0" />
      <Person who="curly" x={124} y={222} s={0.92} face="o" lean={14} legs={[[[-8, -46], [-14, -26], [-10, -8]], [[8, -46], [44, -62], [48, -32]]]} reach={[184, 172, 8]} reachBack={[100, 172, -8]} />
      <path d="M70 176 H214 M70 226 H214" stroke="#7D8AA0" strokeWidth={10} strokeLinecap="round" />
      <path d="M80 176 V262 M112 176 V262 M144 176 V262 M176 176 V262 M206 176 V262" stroke="#7D8AA0" strokeWidth={7} />
      <Rays x={232} y={130} r={46} color="#F04444" />
    </Frame>
  ),
};
