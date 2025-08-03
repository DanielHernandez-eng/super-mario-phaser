/* Global phaser */

import { createAnimations } from "./animations.js";

const config = {
  type: Phaser.AUTO, //donde se va a renderizar el juego webgl, canvas
  width: 256,
  height: 244,
  backgroundColor: "#049cd8",
  parent: "game",
  physics: {
    default: "arcade", //arcade, impact o matter
    arcade: {
      gravity: { y: 300 },
      debug: false
    }
  },
  scene: {
    preload, //se ejecuta para pre-cargar recursos
    create, //se ejecuta cuando el juego comienza
    update, // se ejecuta en cada frame
  },
};

new Phaser.Game(config);
//This -> game -> juego que estamos construyendo

function preload() { //1.
  this.load.image("cloud1", "assets/scenery/overworld/cloud1.png");
  this.load.image("floorbricks", "assets/scenery/overworld/floorbricks.png");
  this.load.spritesheet("mario", "assets/entities/mario.png", {
    frameWidth: 18, //frame width es el tamaño del frame que queremos mostrar (total PX de la imagen / total de sprites)
    frameHeight: 16,
  });

  this.load.audio("gameover", "assets/sound/music/gameover.mp3")
}
function create() {//2.
  //image(x,y, id del asset)
  this.add.image(100, 50, "cloud1").setOrigin(0, 0).setScale(0.15); //origin siempre es x 0.5 y 0.5, los pasamos a 0,0
  this.floor = this.physics.add.staticGroup();
  this.floor.create(0, config.height - 16, "floorbricks").setOrigin(0, 0.5).refreshBody();
  this.floor.create(150, config.height - 16, "floorbricks").setOrigin(0, 0.5).refreshBody();


  this.mario = this.physics.add.sprite(50, 212, "mario").setOrigin(0, 1).setCollideWorldBounds(true).setGravityY(500);
  this.physics.world.setBounds(0, 0, 2000, config.height);
  this.physics.add.collider(this.mario, this.floor);

  this.cameras.main.setBounds(0, 0, 2000, config.height);
  this.cameras.main.startFollow(this.mario)

  createAnimations(this);
  this.keys = this.input.keyboard.createCursorKeys()
}
function update() { //3 continuamente
  if (this.mario.isDead) return
  if (this.keys.left.isDown) {
    this.mario.anims.play("mario-walk", true)
    this.mario.x -= 1.5
    this.mario.flipX = true;
  } else if (this.keys.right.isDown) {
    this.mario.anims.play("mario-walk", true)
    this.mario.x += 1.5
    this.mario.flipX = false;

  } else {
    this.mario.anims.play("mario-idle", true)
  }
  if (this.keys.up.isDown && this.mario.body.touching.down) { //
    this.mario.anims.play("mario-jump",true)
    this.mario.setVelocityY(-300)

  }
  if(!this.mario.body.touching.down){
    this.mario.anims.play("mario-jump",true)
  }
  if (this.mario.y >= config.height) {
    this.mario.isDead = true;
    this.mario.anims.play("mario-dead")
    this.mario.setCollideWorldBounds(false);
    this.sound.add("gameover",{volume:0.3}).play()
    setTimeout(() => {
      this.mario.setVelocityY(-350)
    }, 100)

    setTimeout(() => {
      this.scene.restart()
    }, 2000);
  }
}
