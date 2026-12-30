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
    resource: "fluid",
    baseResource: "matter", // resource required to unlock
    baseAmount() {return player.m.points},
    type: "none",
    row: 0, // 0 is first row
    layerShown(){return hasMilestone("m",3)},

    // calculations
    gainMult() {
        mult = new Decimal(1)
        mult = mult.mul(buyableEffect("f", 11))
        mult = mult.mul(buyableEffect("f", 13))
        mult = mult.mul(buyableEffect("f", 23))
        mult = mult.mul(layers.f.singularityEffect())
        mult = mult.mul(layers.c.chipsEffect())
        const pillar = player.e.equippedArtifacts.pillar
        if (Artifact.hasEffect(pillar, 7)) mult = mult.mul(Artifact.getEffect(pillar, 8))
        return mult
    },
    gainExp() {
        let exp = new Decimal(1)
        if (getBuyableAmount("b",13).gte(3)) exp = exp.mul(layers.b.boxesEffect(3))
        return exp
    },
    generation() {
        return this.gainMult().pow(this.gainExp())
    },
    vaporGen() {
        let gen = buyableEffect("f", 21).mul(layers.c.chipsEffect())
        if (getBuyableAmount("b",13).gte(3)) gen = gen.pow(layers.b.boxesEffect(3))
        return gen
    },
    singularityGen() {
        let gen = Decimal.pow(1.5, getBuyableAmount("f",11).add(getBuyableAmount("f",21)).sub(15))
        gen = gen.mul(buyableEffect("f", 31))
        return gen
    },
    planckPointsGen() {
        let gen = Decimal.pow(1.5, getBuyableAmount("f",13).add(getBuyableAmount("f",23)).sub(13))
        gen = gen.mul(buyableEffect("f", 33))
        return gen
    },
    fluidEffect() {
        return player.f.points.pow(1.5).add(1)
    },
    vaporEffect() {
        return player.f.vapor.pow(2).add(1)
    },
    singularityEffect() {
        let eff = player.f.singularities.pow(0.25).add(1)
        if (getBuyableAmount("b",13).gte(4)) eff = eff.pow(layers.b.boxesEffect(4))
        if (!player.b.fluidToggles[6]) eff = new Decimal(1)
        return eff
    },
    infinityFillEffect(x) {
        if (x == 1) { // fluid infinity
            return player.b.fluidToggles[7] ? player.f.infinityFills[0].pow(0.1).add(1) : new Decimal(1)
        }
        if (x == 2) { // vapor infinity
            return player.b.fluidToggles[8] ? player.f.infinityFills[1].pow(0.2).add(1) : new Decimal(1)
        }
        if (x == 3) { // singular infinity
            return player.f.infinityFills[2].pow(0.01).add(1).pow(buyableEffect("s",12))
        }
    },
    fillSpeed(x) {
        if (x == 1) { // fluid bar fill speed
            return buyableEffect("f",12).div(5).mul(layers.f.infinityFillEffect(1)).mul(buyableEffect("f",32))
        }
        if (x == 2) { // vapor bar fill speed WITHOUT vapor infinity active
            return new Decimal(0.001).div(player.f.vapor.add(1)).mul(buyableEffect("f", 22)).mul(layers.f.infinityFillEffect(2)).mul(buyableEffect("f", 32))
        }
        if (x == 3) { // vapor bar fill speed WITH vapor infinity active
            return new Decimal(0.001).mul(buyableEffect("f", 22)).mul(layers.f.infinityFillEffect(2)).mul(buyableEffect("f", 32))
        }
    },
    boxReset() {
        player.f.buyables[11] = new Decimal(0)
        player.f.buyables[12] = new Decimal(0)
        player.f.buyables[13] = new Decimal(0)
        player.f.buyables[21] = new Decimal(0)
        player.f.buyables[22] = new Decimal(0)
        player.f.buyables[23] = new Decimal(0)
        player.f.buyables[31] = new Decimal(0)
        player.f.buyables[32] = new Decimal(0)
        player.f.buyables[33] = new Decimal(0)
        player.f.points = new Decimal(0)
        player.f.vapor = new Decimal(0)
        player.f.barProgress = [0,0]
        player.f.singularities = new Decimal(0)
        player.f.infinityFills[0] = new Decimal(0)
        player.f.infinityFills[1] = new Decimal(0)
        player.f.planckPoints = new Decimal(0)
    },
    automate() {
        let a = new Decimal(0)
        let b = new Decimal(0)
        let c = new Decimal(0)
        if (player.f.autoFluidBuyables && hasMilestone("f",4)) {
            a = Decimal.log10(1.1)
            b = Decimal.log10(5)
            c = Decimal.log10(3).sub(player.f.points.max(1).log10())
            setBuyableAmount("f", 11, tmp.f.buyables[11].canAfford ? b.mul(-1).add(Decimal.pow(b,2).sub(Decimal.mul(4,a.mul(c))).max(0).sqrt()).div(a.mul(2)).add(1).floor() : getBuyableAmount("f",11))
            a = Decimal.log10(1.2)
            b = Decimal.log10(4)
            c = Decimal.log10(30).sub(player.f.points.max(1).log10())
            setBuyableAmount("f", 12, tmp.f.buyables[12].canAfford ? b.mul(-1).add(Decimal.pow(b,2).sub(Decimal.mul(4,a.mul(c))).max(0).sqrt()).div(a.mul(2)).add(1).floor() : getBuyableAmount("f",12))
            a = Decimal.log10(1.3)
            b = Decimal.log10(6)
            c = Decimal.log10(300).sub(player.f.points.max(1).log10())
            setBuyableAmount("f", 13, tmp.f.buyables[13].canAfford ? b.mul(-1).add(Decimal.pow(b,2).sub(Decimal.mul(4,a.mul(c))).max(0).sqrt()).div(a.mul(2)).add(1).floor() : getBuyableAmount("f",13))
        }
        if (player.f.autoVaporBuyables && hasMilestone("f",4)) {
            a = Decimal.log10(1.05)
            b = Decimal.log10(3)
            c = Decimal.log10(3).sub(player.f.vapor.max(1).log10())
            setBuyableAmount("f", 21, tmp.f.buyables[21].canAfford ? b.mul(-1).add(Decimal.pow(b,2).sub(Decimal.mul(4,a.mul(c))).max(0).sqrt()).div(a.mul(2)).add(1).floor() : getBuyableAmount("f",21))
            a = Decimal.log10(1.1)
            b = Decimal.log10(3)
            c = Decimal.log10(1).sub(player.f.vapor.max(1).log10())
            setBuyableAmount("f", 22, tmp.f.buyables[22].canAfford ? b.mul(-1).add(Decimal.pow(b,2).sub(Decimal.mul(4,a.mul(c))).max(0).sqrt()).div(a.mul(2)).add(1).floor() : getBuyableAmount("f",22))
            a = Decimal.log10(1.15)
            b = Decimal.log10(3)
            c = Decimal.log10(10).sub(player.f.vapor.max(1).log10())
            setBuyableAmount("f", 23, tmp.f.buyables[23].canAfford ? b.mul(-1).add(Decimal.pow(b,2).sub(Decimal.mul(4,a.mul(c))).max(0).sqrt()).div(a.mul(2)).add(1).floor() : getBuyableAmount("f",23))
        }
        if (player.f.autoPlanckBuyables && hasMilestone("f",6)) {
            a = Decimal.log10(1.05)
            b = Decimal.log10(8)
            c = Decimal.log10(20).sub(player.f.planckPoints.max(1).log10())
            setBuyableAmount("f", 31, tmp.f.buyables[31].canAfford ? b.mul(-1).add(Decimal.pow(b,2).sub(Decimal.mul(4,a.mul(c))).max(0).sqrt()).div(a.mul(2)).add(1).floor() : getBuyableAmount("f",31))
            a = Decimal.log10(1.1)
            b = Decimal.log10(12)
            c = Decimal.log10(50).sub(player.f.planckPoints.max(1).log10())
            setBuyableAmount("f", 32, tmp.f.buyables[32].canAfford ? b.mul(-1).add(Decimal.pow(b,2).sub(Decimal.mul(4,a.mul(c))).max(0).sqrt()).div(a.mul(2)).add(1).floor() : getBuyableAmount("f",32))
            a = Decimal.log10(1.15)
            b = Decimal.log10(16)
            c = Decimal.log10(250).sub(player.f.planckPoints.max(1).log10())
            setBuyableAmount("f", 33, tmp.f.buyables[33].canAfford ? b.mul(-1).add(Decimal.pow(b,2).sub(Decimal.mul(4,a.mul(c))).max(0).sqrt()).div(a.mul(2)).add(1).floor() : getBuyableAmount("f",33))
        }
    },
    update(diff) {
        if (!player[this.layer].unlocked && player.m.points.gte(1e66)) player[this.layer].unlocked = true
        if (player[this.layer].unlocked) {
            
        }
    },

    // UI elements
    tabFormat: [
        "milestones",
        "main-display",
        ["display-text", () => `Your juice is multiplying ??? by <h2 style="color: #6cc9fe; text-shadow: 0px 0px 10px #6cc9fe"></h2>x.`],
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