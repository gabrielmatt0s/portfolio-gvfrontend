/* Content remains available if GSAP or its CDN cannot load. */
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.normalizeScroll(true);

  const motion = gsap.matchMedia();

  motion.add("(prefers-reduced-motion: no-preference)", () => {
    /* ---- scroll progress bar ---- */
    gsap.to("#progress", {width:"100%", ease:"none", scrollTrigger:{trigger:document.body,start:"top top",end:"bottom bottom",scrub:true}});

    /* ---- terminal command cycler tied to scroll ---- */
    const commands = ["whoami", "cat sobre.md", "ls ./projetos", "cat skills.json", "./contato.sh"];
    const termCmd = document.getElementById("termCmd");
    ["s-hero","s-about","s-work","s-skills","s-contact"].forEach((id,i) => {
      ScrollTrigger.create({
        trigger:"#"+id, start:"top center", end:"bottom center",
        onEnter:() => {termCmd.textContent = commands[i];},
        onEnterBack:() => {termCmd.textContent = commands[i];}
      });
    });

    /* ---- stack list fill bars ---- */
    document.querySelectorAll(".stack-list .fill").forEach(fill => {
      gsap.to(fill,{width:"100%",duration:.6,scrollTrigger:{trigger:fill.parentElement,start:"top 90%",once:true}});
    });

    /* ---- hero logo + scramble intro ---- */
    const heroLogo = document.querySelector(".hero-logo img");
    if (heroLogo) gsap.from(heroLogo,{ opacity:0, scale:.7, duration:.9, ease:"back.out(1.7)" });

    const scrambleChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&$@";
    function scrambleLine(el){
      const final = el.textContent; const originalLetters = final.split("");
      gsap.to({},{ duration: 1.1,
        onUpdate: function(){
          const revealCount = Math.floor(this.progress() * originalLetters.length);
          let out = "";
          for(let i=0;i<originalLetters.length;i++){
            if(originalLetters[i] === " "){ out += " "; continue; }
            out += (i < revealCount) ? originalLetters[i] : scrambleChars[Math.floor(Math.random()*scrambleChars.length)];
          }
          el.textContent = out;
        },
        onComplete: ()=>{ el.textContent = final; }
      });
    }
    document.querySelectorAll(".hero-name .line").forEach((el,i)=>{
      gsap.delayedCall(0.2 + i*0.35, ()=>scrambleLine(el));
    });
    gsap.from(".hero-name",{ rotationX:-40, transformOrigin:"50% 100%", opacity:0, duration:1, ease:"power3.out" });
    gsap.from(".hero-eyebrow, .hero-sub, .hero-meta, .scroll-cue",{
      opacity:0, y:16, duration:.8, stagger:.12, delay:.9, ease:"power2.out"
    });

    /* ---- infinite marquee, speeds up on scroll velocity ---- */
    const marquee = document.getElementById("marquee");
    if (marquee) {
      marquee.innerHTML += marquee.innerHTML;
      const marqueeTween = gsap.to(marquee,{ xPercent:-50, duration:22, ease:"none", repeat:-1 });
      ScrollTrigger.create({
        onUpdate:(self)=>{
          const v = Math.min(Math.abs(self.getVelocity())/300,4);
          marqueeTween.timeScale(1+v);
        }
      });
    }

    /* ---- generic reveal on scroll ---- */
    gsap.utils.toArray(".reveal").forEach((el)=>{
      gsap.from(el,{ opacity:0, y:28, duration:.9, ease:"power3.out",
        scrollTrigger:{ trigger:el, start:"top 88%" } });
    });

    /* ---- stagger dos itens de cada skill card ---- */
    document.querySelectorAll(".skill-card ul li").forEach(li=>{
      gsap.set(li,{opacity:0,x:-14});
    });
    document.querySelectorAll(".skill-card").forEach(card=>{
      ScrollTrigger.create({
        trigger:card, start:"top 85%",
        onEnter:()=>gsap.to(card.querySelectorAll("ul li"),{opacity:1,x:0,duration:.5,stagger:.08,ease:"power2.out"})
      });
    });

    window.addEventListener("resize",()=>ScrollTrigger.refresh());
  });

  motion.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
    /* ---- custom cursor ---- */
    const dot = document.getElementById("cursorDot");
    const ring = document.getElementById("cursorRing");
    const dotX = gsap.quickTo(dot,"x",{duration:.08,ease:"power2.out"});
    const dotY = gsap.quickTo(dot,"y",{duration:.08,ease:"power2.out"});
    const ringX = gsap.quickTo(ring,"x",{duration:.35,ease:"power2.out"});
    const ringY = gsap.quickTo(ring,"y",{duration:.35,ease:"power2.out"});
    const move = (e)=>{ dotX(e.clientX); dotY(e.clientY); ringX(e.clientX); ringY(e.clientY); };
    window.addEventListener("mousemove",move);

    const ringTargets = document.querySelectorAll("a,.skill-card,.window-media");
    const onEnter = ()=>gsap.to(ring,{scale:2,duration:.3});
    const onLeave = ()=>gsap.to(ring,{scale:1,duration:.3});
    ringTargets.forEach(el=>{
      el.addEventListener("mouseenter",onEnter);
      el.addEventListener("mouseleave",onLeave);
    });

    /* ---- project visual 3D tilt on mousemove ---- */
    const tiltMove = (card)=>(e)=>{
      const r = card.getBoundingClientRect();
      const px = (e.clientX-r.left)/r.width - .5;
      const py = (e.clientY-r.top)/r.height - .5;
      gsap.to(card,{ rotationY:px*10, rotationX:-py*10, duration:.4, ease:"power2.out" });
    };
    const tiltLeave = (card)=>()=>gsap.to(card,{rotationY:0,rotationX:0,duration:.6,ease:"elastic.out(1,0.5)"});
    document.querySelectorAll(".window-media").forEach(card=>{
      card.addEventListener("mousemove",tiltMove(card));
      card.addEventListener("mouseleave",tiltLeave(card));
    });

    /* ---- skill card tilt ---- */
    const skillTiltMove = (card)=>(e)=>{
      const r = card.getBoundingClientRect();
      const px = (e.clientX-r.left)/r.width - .5;
      const py = (e.clientY-r.top)/r.height - .5;
      gsap.to(card,{ rotationY:px*8, rotationX:-py*8, y:-4, duration:.4, ease:"power2.out" });
    };
    const skillTiltLeave = (card)=>()=>gsap.to(card,{rotationY:0,rotationX:0,y:0,duration:.6,ease:"elastic.out(1,0.5)"});
    document.querySelectorAll(".skill-card").forEach(card=>{
      card.addEventListener("mousemove",skillTiltMove(card));
      card.addEventListener("mouseleave",skillTiltLeave(card));
    });

    /* ---- hover magnetico nos links de contato ---- */
    document.querySelectorAll(".contact-row a").forEach(link=>{
      link.addEventListener("mousemove",(e)=>{
        const r = link.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width/2) * .15;
        const y = (e.clientY - r.top - r.height/2) * .4;
        gsap.to(link,{x,y,duration:.25,ease:"power2.out"});
      });
      link.addEventListener("mouseleave",()=>gsap.to(link,{x:0,y:0,duration:.5,ease:"elastic.out(1,0.4)"}));
    });

    /* ---- magnetic hover on the freelance CTA ---- */
    const magneticLink = document.querySelector(".ig-btn");
    if (magneticLink) {
      magneticLink.addEventListener("mousemove",(e)=>{
        const r = magneticLink.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width/2) * .12;
        const y = (e.clientY - r.top - r.height/2) * .4;
        gsap.to(magneticLink,{x,y,duration:.3,ease:"power2.out"});
      });
      magneticLink.addEventListener("mouseleave",()=>gsap.to(magneticLink,{x:0,y:0,duration:.5,ease:"elastic.out(1,0.4)"}));
    }

    return () => {
      window.removeEventListener("mousemove",move);
      ringTargets.forEach(el=>{
        el.removeEventListener("mouseenter",onEnter);
        el.removeEventListener("mouseleave",onLeave);
      });
    };
  });
}
