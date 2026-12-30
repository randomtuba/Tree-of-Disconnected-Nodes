addLayer("j", {
    // general stuff
    name: "juice",
    symbol: "J",
    position: 0, // horizontal position
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
    }},
    color: "#e7e304",
    requires: new Decimal(1e115),
    resource: "juice",
    baseResource: "essence", // resource required to unlock
    baseAmount() {return player.e.points},
    type: "none",
    row: 3, // 0 is first row
    layerShown(){return hasMilestone("c",8)},

    // calculations
    gainMult() {
        mult = new Decimal(1)
        return mult
    },
    gainExp() {
        let exp = new Decimal(1)
        return exp
    },
    generation() {
        return this.gainMult().pow(this.gainExp())
    },
    juiceEffect() {
        return new Decimal(1)
    },
    update(diff) {
        if (!player[this.layer].unlocked && player.e.points.gte(1e115)) player[this.layer].unlocked = true
        if (player[this.layer].unlocked) {
            
        }
    },

    // UI elements
    tabFormat: [
        "milestones",
        "main-display",
        ["display-text", () => `Your juice is multiplying essence generation by <h2 style="color: #e7e304; text-shadow: 0px 0px 10px #e7e304">${format(layers.j.juiceEffect())}</h2>x.`],
        "blank",
        ["display-text", () => `You are getting ${format(layers.j.generation())} juice per second.`],
        "buyables",
    ],
    buyables: {
        
    },
    milestones: {
        
    },
    clickables: {
        
    },
})