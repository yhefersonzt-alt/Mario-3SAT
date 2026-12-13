import Phaser from 'phaser';
import { Adventure } from './scenes/adventure.ts';
import './ui/style.css';

new Phaser.Game({
  type: Phaser.CANVAS, width:400, height:224, parent:'game',
  pixelArt:true, roundPixels:true, antialias:false,
  backgroundColor:'#161631', banner:false,
  input:{ keyboard:false, mouse:false, touch:false },
  audio:{ noAudio:true },
  scene:[Adventure],
});
