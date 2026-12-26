import '../src/style.css';
import {mountWaferDetective} from '../src/missions/wafer-detective.js';
const launcher=document.getElementById('launch-review');
const mission=mountWaferDetective({onClose:()=>launcher.focus()});
document.querySelector('.wd-exit').textContent='← Back to preview';
launcher.onclick=()=>mission.open();
mission.open();
