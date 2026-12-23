import { portraitArt } from "./art.js";

export default function Portrait({ story, who }) {
  return <img className="portrait" src={portraitArt(story, who)} width="448" height="600" alt={"Tranh minh hoạ " + who.name} />;
}
