import { Head } from "../parts";
import { C, Move, On, Packet, Say, Stage, T, Tint, type Key, type Span } from "../stage";

/* The layer-cache lesson from 04_Docker/03. Docker Images.md: the first build runs
   every line; after a change in the code only COPY . . runs again, the rest come
   from cache. Then the Compose file of lesson 07 brings its services up. */
export const seconds = 16;

const lines = [
  { text: "FROM python:3.9-slim", c: C.teal },
  { text: "COPY requirements.txt .", c: C.go },
  { text: "RUN pip install flask", c: C.warn },
  { text: "COPY . .", c: "#a78bfa" },
];
const FIRST = [0.5, 1.4, 2.2, 3.6, 4.2];
const EDIT = 5;
const SECOND = [6, 6.35, 6.7, 7.05, 7.9];
const UP = 9.6;
const END = 15.6;
const layerY = (i: number) => 98 - i * 20;
const services = [
  { name: "web", sub: "8080:80", from: UP + 0.6 },
  { name: "mongodb", sub: "database", from: UP + 1.1 },
  { name: "redis", sub: "alpine", from: UP + 1.6 },
];

const Scene = () => (
  <Stage seconds={seconds} still={8.4}>
    <Head side={<Say x={308} y={14.5} size={10.5} anchor="end" c={C.teal} at={[[0, "docker build"], [EDIT, "app.py changed"], [SECOND[0], "docker build"], [UP, "docker-compose up"], [END, "docker build"]]} />}>
      Dockerfile
    </Head>

    <rect x="12" y="30" width="166" height="92" rx="5" fill={C.panel} stroke={C.line} />
    <On at={[[0, UP], [END, seconds]]}>
      <Move
        keys={[...FIRST.slice(0, 4), ...SECOND.slice(0, 4)].flatMap((from, n): Key[] => {
          const y = 34 + (n % 4) * 21;
          const to = n < 3 ? FIRST[n + 1] : n === 3 ? SECOND[0] : SECOND[n - 3];
          return [[from, { y }], [Math.max(from + 0.05, to - 0.2), { y }]];
        })}
      >
        <rect x="16" width="158" height="19" rx="3" fill={C.teal} fillOpacity="0.16" />
      </Move>
    </On>
    {lines.map(({ text }, i) => (
      <T key={text} x={22} y={47.5 + i * 21} size={10.5}>{text}</T>
    ))}

    {/* the image, one layer per line */}
    {lines.map(({ text, c }, i) => (
      <g key={text}>
        <rect x="196" y={layerY(i)} width="66" height="17" rx="3" stroke={C.line} strokeDasharray="3 3" />
        <Move
          keys={
            i < 3
              ? [[FIRST[i], { y: -26, o: 0 }], [FIRST[i] + 0.1, { o: 1 }], [FIRST[i] + 0.45, { y: 0, o: 1 }], [END, { o: 1 }], [seconds, { o: 0 }]]
              : [[FIRST[i], { y: -26, o: 0 }], [FIRST[i] + 0.1, { o: 1 }], [FIRST[i] + 0.45, { y: 0, o: 1 }], [EDIT + 0.4, { x: 0, o: 1 }], [EDIT + 0.8, { x: 44, o: 0 }], [EDIT + 0.9, { x: 0, y: -26 }], [SECOND[3], { y: -26, o: 0 }], [SECOND[3] + 0.1, { o: 1 }], [SECOND[3] + 0.45, { y: 0, o: 1 }], [END, { o: 1 }], [seconds, { o: 0 }]]
          }
        >
          <rect x="196" y={layerY(i)} width="66" height="17" rx="3" fill={c} fillOpacity="0.35" stroke={c} />
        </Move>
        {i < 3 && (
          <On at={[[SECOND[i], UP]]}>
            <T x={269} y={layerY(i) + 12.5} size={10.5} c={C.go}>CACHED</T>
          </On>
        )}
        {i === 3 && (
          <On at={[[SECOND[3] + 0.4, UP]]}>
            <T x={269} y={layerY(i) + 12.5} size={10.5} c="#a78bfa">built</T>
          </On>
        )}
      </g>
    ))}
    <On at={[[2.2, 3.6]]}>
      <T x={269} y={layerY(2) + 12.5} size={10.5} c={C.warn}>slow</T>
    </On>
    <Say x={229} y={131} anchor="middle" size={11} c={C.dim} at={[[0, "myapp:v1"], [SECOND[4], "myapp:v2"], [END, "myapp:v1"]]} />

    {/* compose */}
    <path d="M229 136V143M46 143H274" stroke={C.line} strokeWidth="1.5" />
    {services.map(({ name, sub, from }, i) => {
      const x = 12 + i * 102;
      return (
        <g key={name}>
          <path d={`M${x + 46} 143V150`} stroke={C.line} strokeWidth="1.5" />
          <Packet path={[[229, 136], [229, 143], [x + 46, 143], [x + 46, 150]]} at={[[from - 0.5, from]]} />
          <Tint at={[[0, C.line], [from, C.go], [END, C.line]]}>
            <rect x={x} y="150" width="92" height="40" rx="5" fill={C.panel} stroke="currentColor" strokeWidth="1.5" />
            <path d={`M${x + 10} 159v22M${x + 16} 159v22M${x + 22} 159v22`} stroke="currentColor" strokeWidth="2" />
          </Tint>
          <T x={x + 31} y={167} size={11}>{name}</T>
          <T x={x + 31} y={182} size={10} c={C.dim}>{sub}</T>
          <On at={Array.from({ length: 3 }, (_, n): Span => [from + 0.4 + n * 1.2, from + 1 + n * 1.2])}>
            <circle cx={x + 84} cy="158" r="3" fill={C.go} />
          </On>
        </g>
      );
    })}
  </Stage>
);

export default Scene;
