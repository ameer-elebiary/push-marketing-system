// src/ui/pages.tsx
var MarketingNav = /* @__PURE__ */ __name(({ home }) => /* @__PURE__ */ jsxDEV("nav", { class: "mk-nav", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
  /* @__PURE__ */ jsxDEV("a", { class: "pm-brand", href: home || "#top", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-mark", children: "P" }),
    "PUSH ",
    /* @__PURE__ */ jsxDEV("span", { class: "pm-brand-sub", children: "Marketing System" })
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "gap:4px", children: [
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm btn-quiet", href: "/pricing", children: "Pricing" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm btn-quiet", href: home ? "/app" : "#start", onclick: home ? void 0 : "showLogin()", children: "Log in" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm btn-accent", href: home ? "/#start" : "#start", children: "Start free" })
  ] })
] }) }), "MarketingNav");
var Landing = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "PUSH Marketing System \u2014 your marketing department, as software", description: "Fire the agency. PUSH runs your marketing end-to-end \u2014 writes, designs, publishes, and proves the ROI in one system that learns your brand.", wide: true, chrome: /* @__PURE__ */ jsxDEV(MarketingNav, {}), children: [
  /* @__PURE__ */ jsxDEV("div", { class: "lp", children: [
    /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
        .lp-hero .pm-wrap{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(32px,5vw,68px);align-items:center}
        .lp-kick{margin:30px 0 0;font-size:14px;color:var(--ink-3);max-width:44ch}
        /* The proof card. A SOLID raised surface in the instrument language \u2014 depth from
           a hairline, an inset highlight and an ambient shadow, never a backdrop blur. */
        .lp-visual{background:var(--glass-1);
            border-radius:var(--r-panel);padding:clamp(22px,2.6vw,30px);
            box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2);border-top:2px solid var(--accent)}
        .lp-bars{display:flex;align-items:flex-end;gap:10px;height:132px;margin:18px 0 20px}
        .lp-bars i{flex:1;border-radius:7px 7px 4px 4px;background:var(--hover-bg);box-shadow:inset 0 0 0 1px var(--hairline-2)}
        .lp-bars i.hi{background:var(--accent);box-shadow:0 6px 18px -6px rgba(227,179,65,.55)}
        .lp-flow{display:flex;align-items:baseline;gap:9px;font-size:17px;font-weight:600;
            letter-spacing:-.018em;margin:0 0 6px}
        .lp-flow .arw{color:var(--accent-ink)}
        .lp-roi{font-size:clamp(34px,4.6vw,46px);font-weight:700;letter-spacing:-.035em;line-height:1;
            font-variant-numeric:tabular-nums}
        .lp-roi span{font-size:15px;font-weight:600;letter-spacing:.02em;color:var(--accent-ink);margin-left:6px}
        .lp-statement{font-size:clamp(19px,2.5vw,25px);color:var(--ink-2);max-width:50ch;margin:0;line-height:1.4}
        .lp-statement strong{color:var(--ink);font-weight:640}
        .lp-step{padding:24px 22px}
        .lp-num{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;
            border-radius:10px;background:var(--navy);color:#fff;font-weight:660;font-size:13px;
            margin-bottom:15px;box-shadow:var(--spec),0 3px 9px -3px rgba(16,24,40,.6)}
        .lp-step h3{margin:0 0 6px}
        .lp-step p{margin:0;font-size:14px;color:var(--ink-2)}
        .lp-pillar{padding:28px 26px}
        .lp-pillar .ico{width:26px;height:26px;color:var(--accent-ink);margin-bottom:18px;display:block}
        .lp-pillar h3{margin:0 0 8px;font-size:18px;letter-spacing:-.02em}
        .lp-pillar p{margin:0;font-size:14.5px;color:var(--ink-2)}
        /* Comparison. A table, drawn as a table, with only the PUSH column tinted \u2014
           one place to look. */
        .lp-cmp{border-radius:var(--r-panel);overflow:hidden;background:var(--glass-1);
            box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-1);margin-top:38px}
        .lp-cmp .row{display:grid;grid-template-columns:1.05fr 1fr 1fr;border-top:1px solid var(--hairline-2)}
        .lp-cmp .row:first-child{border-top:0}
        .lp-cmp .cell{padding:15px 20px;font-size:14.5px;color:var(--ink-2)}
        .lp-cmp .head{font-size:10.5px;font-weight:640;letter-spacing:.075em;text-transform:uppercase;color:var(--ink-3)}
        .lp-cmp .lbl{font-weight:600;color:var(--ink)}
        .lp-cmp .ps{background:var(--accent-wash);color:var(--ink);font-weight:560}
        .lp-cmp .head.ps{color:var(--accent-ink)}
        .lp-start-band .pm-wrap{display:grid;grid-template-columns:1.02fr .98fr;gap:clamp(28px,5vw,64px);align-items:center}
        .lp-checks{list-style:none;padding:0;margin:22px 0 0;display:grid;gap:11px}
        .lp-checks li{display:flex;gap:11px;align-items:flex-start;color:var(--ink-2);font-size:15px}
        .lp-checks svg{flex:none;width:18px;height:18px;color:var(--accent-ink);margin-top:2px}
        .lp-start{background:var(--glass-1);
            border-radius:var(--r-panel);padding:clamp(24px,3vw,34px);
            box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2);
            width:100%;max-width:440px;margin-left:auto}
        .lp-start .submit{width:100%;margin-top:14px}
        .lp-toggle{margin:16px 0 0;text-align:center;font-size:13.5px;color:var(--ink-3)}
        .lp-toggle a{color:var(--accent-ink);font-weight:600;cursor:pointer;text-decoration:none}
        @media (max-width:860px){
          .lp-hero .pm-wrap{grid-template-columns:1fr}
          .lp-visual{order:2}
          .lp-start-band .pm-wrap{grid-template-columns:1fr}
          .lp-start{margin:0 auto}
          .lp-cmp .cell{padding:12px 14px;font-size:13.5px}
        }
      ` } }),
    /* @__PURE__ */ jsxDEV("section", { id: "top", class: "mk-band tint lp-hero", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "Your marketing department \u2014 as software" }),
        /* @__PURE__ */ jsxDEV("h1", { class: "mk-display", children: [
          "Fire the agency.",
          /* @__PURE__ */ jsxDEV("br", {}),
          "Install the department."
        ] }),
        /* @__PURE__ */ jsxDEV("p", { class: "mk-sub", children: "PUSH writes it, designs it, and publishes it \u2014 then measures what it made, in money. The only marketing that proves it worked." }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "gap:10px", children: [
          /* @__PURE__ */ jsxDEV("a", { class: "btn btn-lg btn-accent", href: "#start", children: "Start free" }),
          /* @__PURE__ */ jsxDEV("a", { class: "btn btn-lg", href: "#how", children: "See how it works" })
        ] }),
        /* @__PURE__ */ jsxDEV("p", { class: "lp-kick", children: "Teach it your brand once. Run every brand you own from one login." })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "lp-visual", "aria-hidden": "true", children: [
        /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", style: "margin-bottom:4px", children: "Live ROI" }),
        /* @__PURE__ */ jsxDEV("h3", { children: "Return on this month's spend" }),
        /* @__PURE__ */ jsxDEV("div", { class: "lp-bars", children: [
          /* @__PURE__ */ jsxDEV("i", { style: "height:38%" }),
          /* @__PURE__ */ jsxDEV("i", { style: "height:56%" }),
          /* @__PURE__ */ jsxDEV("i", { style: "height:47%" }),
          /* @__PURE__ */ jsxDEV("i", { style: "height:72%" }),
          /* @__PURE__ */ jsxDEV("i", { class: "hi", style: "height:100%" }),
          /* @__PURE__ */ jsxDEV("i", { style: "height:64%" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-inset", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "pm-meta", style: "margin-bottom:8px", children: "EXAMPLE CAMPAIGN" }),
          /* @__PURE__ */ jsxDEV("div", { class: "lp-flow", children: [
            "Spent $40 ",
            /* @__PURE__ */ jsxDEV("span", { class: "arw", children: "\u2192" }),
            " Made $220"
          ] }),
          /* @__PURE__ */ jsxDEV("div", { class: "lp-roi", children: [
            "450%",
            /* @__PURE__ */ jsxDEV("span", { children: "ROI" })
          ] })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", style: "max-width:19ch", children: "You're paying either way \u2014 and flying blind." }),
      /* @__PURE__ */ jsxDEV("p", { class: "lp-statement", children: [
        "Agencies are expensive and can't ",
        /* @__PURE__ */ jsxDEV("strong", { children: "prove" }),
        " a single dollar came back. Tools are generic and still leave the work to you. PUSH does the work ",
        /* @__PURE__ */ jsxDEV("strong", { children: "and" }),
        " shows you the money."
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { id: "how", class: "mk-band tint", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", children: "How it works" }),
      /* @__PURE__ */ jsxDEV("p", { class: "mk-lede", children: "From website URL to published, measured campaigns \u2014 in four moves." }),
      /* @__PURE__ */ jsxDEV("div", { class: "mk-grid-3", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-step", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "lp-num", children: "1" }),
          /* @__PURE__ */ jsxDEV("h3", { children: "Teach your brand" }),
          /* @__PURE__ */ jsxDEV("p", { children: "Paste your website URL and it learns your voice, audience and offer in seconds \u2014 or tell it yourself." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-step", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "lp-num", children: "2" }),
          /* @__PURE__ */ jsxDEV("h3", { children: "It makes the work" }),
          /* @__PURE__ */ jsxDEV("p", { children: "On-brand copy and AI images, ready to run. No brief, no back-and-forth, no waiting on a designer." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-step", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "lp-num", children: "3" }),
          /* @__PURE__ */ jsxDEV("h3", { children: "Publish or schedule" }),
          /* @__PURE__ */ jsxDEV("p", { children: "Auto-publish across your channels, or keep the approval dial on you. You choose how much rope it gets." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-step", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "lp-num", children: "4" }),
          /* @__PURE__ */ jsxDEV("h3", { children: "See the ROI" }),
          /* @__PURE__ */ jsxDEV("p", { children: "Live returns in money, not likes. And it learns from every winner, so next quarter is sharper." })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", children: "What you're installing" }),
      /* @__PURE__ */ jsxDEV("p", { class: "mk-lede", children: "Not another tool. A department that runs, proves, and compounds." }),
      /* @__PURE__ */ jsxDEV("div", { class: "mk-grid-3", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-pillar", children: [
          /* @__PURE__ */ jsxDEV("svg", { class: "ico", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.7", "stroke-linecap": "round", "stroke-linejoin": "round", children: /* @__PURE__ */ jsxDEV("path", { d: "M4 5h16M4 12h16M4 19h10" }) }),
          /* @__PURE__ */ jsxDEV("h3", { children: "Runs it all" }),
          /* @__PURE__ */ jsxDEV("p", { children: "Teach your brand once, then it writes, designs, schedules and publishes \u2014 the whole department, on tap." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-pillar", children: [
          /* @__PURE__ */ jsxDEV("svg", { class: "ico", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.7", "stroke-linecap": "round", "stroke-linejoin": "round", children: /* @__PURE__ */ jsxDEV("path", { d: "M4 20V10M10 20V4M16 20v-7M22 20H2" }) }),
          /* @__PURE__ */ jsxDEV("h3", { children: "Proves the return" }),
          /* @__PURE__ */ jsxDEV("p", { children: "A live ROI and ROAS dashboard in real money. Every dollar spent is traceable to what it made." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-panel lp-pillar", children: [
          /* @__PURE__ */ jsxDEV("svg", { class: "ico", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.7", "stroke-linecap": "round", "stroke-linejoin": "round", children: [
            /* @__PURE__ */ jsxDEV("path", { d: "M12 3a9 9 0 1 0 9 9" }),
            /* @__PURE__ */ jsxDEV("path", { d: "M21 4v5h-5" }),
            /* @__PURE__ */ jsxDEV("path", { d: "M14.6 12a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0" })
          ] }),
          /* @__PURE__ */ jsxDEV("h3", { children: "Gets smarter every quarter" }),
          /* @__PURE__ */ jsxDEV("p", { children: "A Brand Brain that learns from your edits and your winners. It compounds \u2014 and nobody can copy your brain." })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band ink", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", style: "display:flex;gap:44px;align-items:center;flex-wrap:wrap", children: [
      /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:280px", children: [
        /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", children: "In money, not vanity metrics." }),
        /* @__PURE__ */ jsxDEV("p", { class: "mk-lede", children: "No impressions theatre. PUSH ties spend to revenue and shows you the number that actually matters." })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { style: "min-width:250px;background:rgba(255,255,255,.06);border-radius:var(--r-inner);padding:20px 22px;box-shadow:inset 0 1px 0 rgba(255,255,255,.14)", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-meta", style: "margin-bottom:8px;color:#8F9CB3", children: "EXAMPLE CAMPAIGN" }),
        /* @__PURE__ */ jsxDEV("div", { class: "lp-flow", style: "color:#fff", children: [
          "Spent $40 ",
          /* @__PURE__ */ jsxDEV("span", { class: "arw", style: "color:var(--accent)", children: "\u2192" }),
          " Made $220"
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "lp-roi", style: "color:#fff", children: [
          "450%",
          /* @__PURE__ */ jsxDEV("span", { style: "color:var(--accent)", children: "ROI" })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band tint", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", children: "Why not an agency" }),
      /* @__PURE__ */ jsxDEV("div", { class: "lp-cmp", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "row", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cell head", children: "\xA0" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell head", children: "Agency" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell head ps", children: "PUSH" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "row", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cell lbl", children: "Cost" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell", children: "Retainer every month" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell ps", children: "A fraction, no headcount" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "row", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cell lbl", children: "Proof of ROI" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell", children: "Slides and vibes" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell ps", children: "Live ROI in real money" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "row", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cell lbl", children: "Speed" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell", children: "Days per round" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell ps", children: "Minutes, on demand" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "row", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cell lbl", children: "Lock-in" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell", children: "Leaves with your knowledge" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell ps", children: "The brain stays yours" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "row", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cell lbl", children: "Learns over time" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell", children: "Starts over each brief" }),
          /* @__PURE__ */ jsxDEV("div", { class: "cell ps", children: "Compounds every quarter" })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { id: "start", class: "mk-band paper lp-start-band", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", children: "Install your department today." }),
        /* @__PURE__ */ jsxDEV("p", { class: "mk-lede", children: "Two minutes to set up. Free to start. It proves itself before you pay for anything." }),
        /* @__PURE__ */ jsxDEV("ul", { class: "lp-checks", children: [
          /* @__PURE__ */ jsxDEV("li", { children: [
            /* @__PURE__ */ jsxDEV("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round", children: /* @__PURE__ */ jsxDEV("path", { d: "M20 6 9 17l-5-5" }) }),
            "Learns your brand from your website"
          ] }),
          /* @__PURE__ */ jsxDEV("li", { children: [
            /* @__PURE__ */ jsxDEV("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round", children: /* @__PURE__ */ jsxDEV("path", { d: "M20 6 9 17l-5-5" }) }),
            "Writes, designs, and publishes on-brand"
          ] }),
          /* @__PURE__ */ jsxDEV("li", { children: [
            /* @__PURE__ */ jsxDEV("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2.2", "stroke-linecap": "round", "stroke-linejoin": "round", children: /* @__PURE__ */ jsxDEV("path", { d: "M20 6 9 17l-5-5" }) }),
            "Shows live ROI in real money"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "lp-start", children: [
        /* @__PURE__ */ jsxDEV("div", { id: "signupBox", children: [
          /* @__PURE__ */ jsxDEV("h2", { children: "Start free" }),
          /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:18px", children: "Install your marketing department in two minutes." }),
          /* @__PURE__ */ jsxDEV("form", { method: "post", action: "/auth/signup", onsubmit: "return toJson(this)", children: [
            /* @__PURE__ */ jsxDEV("label", { for: "su-company", children: "Company name" }),
            /* @__PURE__ */ jsxDEV("input", { id: "su-company", name: "accountName", required: true }),
            /* @__PURE__ */ jsxDEV("label", { for: "su-email", children: "Email" }),
            /* @__PURE__ */ jsxDEV("input", { id: "su-email", type: "email", name: "email", required: true }),
            /* @__PURE__ */ jsxDEV("label", { for: "su-password", children: "Password" }),
            /* @__PURE__ */ jsxDEV("input", { id: "su-password", type: "password", name: "password", required: true, minlength: 6 }),
            /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-lg btn-accent submit", children: "Create account" })
          ] }),
          /* @__PURE__ */ jsxDEV("p", { class: "lp-toggle", style: "margin-top:10px;color:var(--ink-3)", children: [
            "By creating an account you agree to the ",
            /* @__PURE__ */ jsxDEV("a", { href: "/terms", children: "Terms" }),
            " and ",
            /* @__PURE__ */ jsxDEV("a", { href: "/privacy", children: "Privacy Policy" }),
            "."
          ] }),
          /* @__PURE__ */ jsxDEV("p", { class: "lp-toggle", children: [
            "Already have an account? ",
            /* @__PURE__ */ jsxDEV("a", { onclick: "toggleAuth()", children: "Log in" })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { id: "loginBox", style: "display:none", children: [
          /* @__PURE__ */ jsxDEV("h2", { children: "Welcome back" }),
          /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:18px", children: "Log in to your marketing department." }),
          /* @__PURE__ */ jsxDEV("form", { method: "post", action: "/auth/login", onsubmit: "return toJson(this)", children: [
            /* @__PURE__ */ jsxDEV("label", { for: "li-email", children: "Email" }),
            /* @__PURE__ */ jsxDEV("input", { id: "li-email", type: "email", name: "email", required: true }),
            /* @__PURE__ */ jsxDEV("label", { for: "li-password", children: "Password" }),
            /* @__PURE__ */ jsxDEV("input", { id: "li-password", type: "password", name: "password", required: true }),
            /* @__PURE__ */ jsxDEV("p", { style: "margin:6px 0 0;text-align:right", children: /* @__PURE__ */ jsxDEV("a", { href: "/forgot", style: "color:var(--accent-ink);font-weight:600;font-size:13px", children: "Forgot your password?" }) }),
            /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-lg btn-accent submit", children: "Log in" })
          ] }),
          /* @__PURE__ */ jsxDEV("p", { class: "lp-toggle", children: [
            "New here? ",
            /* @__PURE__ */ jsxDEV("a", { onclick: "toggleAuth()", children: "Create an account" })
          ] })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV(Footer, {})
  ] }),
  /* @__PURE__ */ jsxDEV(ConsentBanner, {}),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      async function toJson(f){ event.preventDefault();
        const d=Object.fromEntries(new FormData(f).entries());
        const r=await fetch(f.action,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
        if(r.ok) location.href='/app'; else alert((await r.json()).error||'error'); return false; }
      function toggleAuth(){ var s=document.getElementById('signupBox'), l=document.getElementById('loginBox');
        var showLogin=(l.style.display==='none'); l.style.display=showLogin?'block':'none'; s.style.display=showLogin?'none':'block'; }
      function showLogin(){ var s=document.getElementById('signupBox'), l=document.getElementById('loginBox');
        l.style.display='block'; s.style.display='none'; }
    ` } })
] }), "Landing");
var Pricing = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Pricing \u2014 PUSH Marketing System", description: "Simple plans for solo brands to full agencies. Start free.", wide: true, chrome: /* @__PURE__ */ jsxDEV(MarketingNav, { home: "/" }), children: [
  /* @__PURE__ */ jsxDEV("div", { class: "lp", children: [
    /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
        .lp-price-hero{text-align:center}
        .lp-price-hero .pm-eyebrow{margin-bottom:14px}
        .lp-price-hero h1{max-width:19ch;margin:0 auto}
        .lp-price-hero p{margin:16px auto 0}
        .lp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:46px;align-items:stretch}
        /* The plan card. The popular one earns its emphasis from ELEVATION and a
           tinted ground, not a coloured outline \u2014 depth is the material's job. */
        .lp-plan{background:var(--glass-1);
            border-radius:var(--r-panel);padding:30px 26px;display:flex;flex-direction:column;
            box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-1);position:relative;
            transition:transform var(--dur) var(--ease),box-shadow var(--dur) var(--ease)}
        .lp-plan:hover{transform:translateY(-2px);box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2)}
        /* The popular plan earns its emphasis from ELEVATION and an accent top rule, not a
           gradient wash \u2014 the same way every feature surface signals itself. */
        .lp-plan.pop{border-top:2px solid var(--accent);
            box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2)}
        .lp-plan .pop-tag{position:absolute;top:14px;right:16px;background:var(--accent);color:var(--accent-on);
            font-weight:620;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;
            padding:4px 9px;border-radius:var(--r-chip);white-space:nowrap;
            box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
        .lp-plan .pname{font-size:13px;font-weight:640;color:var(--ink-3);letter-spacing:.06em;
            text-transform:uppercase;margin:0}
        .lp-plan .pprice{font-size:clamp(30px,3.4vw,38px);font-weight:700;letter-spacing:-.035em;
            margin:12px 0 22px;line-height:1;font-variant-numeric:tabular-nums}
        .lp-plan ul{list-style:none;padding:0;margin:0 0 24px;display:grid;gap:10px;flex:1}
        .lp-plan li{display:flex;gap:10px;align-items:flex-start;color:var(--ink-2);font-size:14.5px}
        .lp-plan li svg{flex:none;width:17px;height:17px;color:var(--accent-ink);margin-top:3px}
        .lp-plan .cta{margin-top:auto;width:100%}
        .lp-trust{text-align:center}
        .lp-trust p{margin:0 auto 10px;color:var(--ink-2);max-width:56ch}
        @media (max-width:860px){ .lp-grid{grid-template-columns:1fr} }
      ` } }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band tint lp-price-hero", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "Pricing" }),
      /* @__PURE__ */ jsxDEV("h1", { class: "mk-h2", children: "Simple pricing. Start free, upgrade when it pays for itself." }),
      /* @__PURE__ */ jsxDEV("p", { class: "mk-lede", style: "max-width:52ch", children: "Solo brand or full agency \u2014 same engine, higher limits as you grow. No card to start." })
    ] }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band", style: "padding-top:0", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: /* @__PURE__ */ jsxDEV("div", { id: "planGrid", class: "lp-grid", "aria-live": "polite", children: /* @__PURE__ */ jsxDEV("noscript", { children: [
      "Enable JavaScript to see live plans, or start free at ",
      /* @__PURE__ */ jsxDEV("a", { href: "/#start", children: "the signup page" }),
      "."
    ] }) }) }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "mk-band paper lp-trust", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
      /* @__PURE__ */ jsxDEV("h2", { class: "mk-h2", style: "max-width:24ch;margin-left:auto;margin-right:auto", children: "No lock-in. Cancel anytime. Your data stays yours." }),
      /* @__PURE__ */ jsxDEV("p", { children: "All plans run on the same engine \u2014 higher tiers just lift the limits." }),
      /* @__PURE__ */ jsxDEV("p", { children: "Start free and upgrade in-app from Settings whenever a plan pays for itself." })
    ] }) }),
    /* @__PURE__ */ jsxDEV(Footer, {})
  ] }),
  /* @__PURE__ */ jsxDEV(ConsentBanner, {}),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      (function(){
        var POP = { starter: 1, pro: 1 };
        function lim(n){ return n === -1 ? 'Unlimited' : String(n); }
        function feature(label){
          return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>' + label + '</li>';
        }
        function card(p){
          var L = p.limits || {};
          var brands = L.brands === -1 ? 'Unlimited brands' : esc(lim(L.brands)) + ' brand' + (L.brands === 1 ? '' : 's');
          var members = esc(lim(L.members)) + ' team member' + (L.members === 1 ? '' : 's');
          var conns = L.connections === -1 ? 'Unlimited channels' : esc(lim(L.connections)) + ' channel' + (L.connections === 1 ? '' : 's');
          var gens = esc(lim(L.generationsPerMonth)) + ' generations/mo';
          var pop = POP[p.key];
          var isFree = p.key === 'free';
          var ctaLabel = isFree ? 'Start free' : 'Start free, upgrade in-app';
          var ctaClass = (pop || isFree) ? 'btn-accent' : '';
          return '<div class="lp-plan' + (pop ? ' pop' : '') + '">' +
            (pop ? '<span class="pop-tag">Most popular</span>' : '') +
            '<p class="pname">' + esc(p.name) + '</p>' +
            '<div class="pprice">' + esc(p.priceLabel) + '</div>' +
            '<ul>' + feature(brands) + feature(gens) + feature(members) + feature(conns) + '</ul>' +
            '<a class="btn btn-lg cta ' + ctaClass + '" href="/#start">' + ctaLabel + '</a>' +
          '</div>';
        }
        var grid = document.getElementById('planGrid');
        fetch('/api/plans').then(function(r){ return r.json(); }).then(function(d){
          var plans = (d && d.plans) || [];
          grid.innerHTML = plans.map(card).join('');
        }).catch(function(){
          grid.innerHTML = '<p class="pm-empty" style="grid-column:1/-1">Couldn\\'t load plans. <a href="/#start">Start free</a> and pick a plan in-app.</p>';
        });
      })();
    ` } })
] }), "Pricing");
var AppShell = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Studio \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/app" }), children: [
  /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
      /* Studio composition. Two columns on a real screen: the WORK on the left,
         the brand CONTEXT on a rail to the right. The review list spans both,
         because it is the thing this page is actually for. */
      .st-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(272px,.85fr);
        gap:clamp(14px,1.8vw,20px);align-items:start}
      .st-rail{display:grid;gap:clamp(14px,1.8vw,20px);position:sticky;top:76px}
      @media (max-width:960px){.st-grid{grid-template-columns:1fr}.st-rail{position:static}}
      /* First-run welcome: a solid raised feature surface, not a gradient. The accent
         top rule and the accent primary button are the only colour \u2014 a designed first
         moment, in the same instrument language as everything else. */
      .st-hero{position:relative;background:var(--glass-1);border-top:2px solid var(--accent);
        border-radius:var(--r-panel);padding:clamp(24px,3.2vw,36px);
        box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2)}
      .st-hero h2{font-size:clamp(23px,3vw,30px);letter-spacing:-.028em;margin:0 0 8px}
      .st-hero p{color:var(--ink-2);margin:0 0 22px;max-width:46ch}
      .st-hero a{color:var(--accent-ink);font-weight:600;cursor:pointer;text-decoration:none;font-size:13.5px}
      .st-chip{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:560;
        padding:6px 11px;border-radius:var(--r-chip);background:var(--glass-2);color:var(--ink-2);
        box-shadow:inset 0 0 0 1px var(--hairline-2)}
      .st-chip.done{color:var(--ok);background:var(--ok-wash)}
      /* A step chip is a deep-link into the studio: it stays a chip, but reads as
         pressable and takes you to where that step gets done. */
      button.st-chip{border:0;cursor:pointer;font-family:inherit;
        transition:background var(--dur-fast) var(--ease),color var(--dur-fast) var(--ease)}
      button.st-chip:hover{color:var(--ink);background:var(--hover-bg)}
      button.st-chip.done:hover{color:var(--ok);background:var(--ok-wash)}
      /* One post. The body is the hero of the row; everything else is quiet until
         it needs not to be. */
      .st-post{padding:16px 0;border-top:1px solid var(--hairline-2)}
      .st-post:first-child{border-top:0}
      .st-post textarea{min-height:74px;margin:8px 0}
      .st-post-hd{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
      .st-acts{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px}
      .st-fail{border-radius:var(--r-inner);padding:10px 13px;margin:8px 0;
        background:var(--bad-wash);box-shadow:inset 0 0 0 1px rgba(179,38,30,.18)}
      .st-cmt{border-left:2px solid var(--hairline);padding:3px 0 3px 11px;margin:7px 0}
      .st-cmt.decision{border-left-color:var(--accent)}
      .st-fact{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 0;
        border-top:1px solid var(--hairline-2)}
      .st-fact:first-child{border-top:0}
      .st-kind{min-width:74px;font-size:11px;font-weight:640;letter-spacing:.06em;
        text-transform:uppercase;color:var(--ink-3)}
    ` } }),
  /* @__PURE__ */ jsxDEV(PageHead, { eyebrow: "Studio", title: "Make the work", lede: "Teach the brand once, then generate, review and ship. Everything this account has made lives below.", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "margin-top:18px", children: [
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-accent", href: "#genCard", children: "Generate posts" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn", href: "/queue", children: "Review queue" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-quiet", href: "/dashboard", children: "See the ROI" }),
    /* @__PURE__ */ jsxDEV("a", { class: "btn btn-quiet", href: "#recurringCard", children: "Recurring" })
  ] }) }),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
    /* @__PURE__ */ jsxDEV("div", { id: "firstRunHero", class: "st-hero", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", style: "color:var(--accent-ink)", children: "Start here \xB7 first run" }),
      /* @__PURE__ */ jsxDEV("h2", { children: "Set up your brand in 30 seconds" }),
      /* @__PURE__ */ jsxDEV("p", { children: "Paste your website \u2014 we'll draft your brand, voice and audience for you." }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "max-width:520px;gap:8px", children: [
        /* @__PURE__ */ jsxDEV("input", { id: "heroImportUrl", placeholder: "https://yourbrand.com", style: "flex:1;min-width:210px;margin:0" }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-accent", id: "heroImportBtn", onclick: "importSite(true)", children: "Read my site" })
      ] }),
      /* @__PURE__ */ jsxDEV("p", { id: "heroImportNote", "aria-live": "polite", style: "font-size:12.5px;color:var(--ink-3);margin:10px 0 0;min-height:1em" }),
      /* @__PURE__ */ jsxDEV("p", { class: "pm-row", style: "margin:16px 0 0;gap:20px", children: [
        /* @__PURE__ */ jsxDEV("a", { onclick: "scrollToTeach()", children: "or set it up manually \u2193" }),
        /* @__PURE__ */ jsxDEV("a", { id: "heroDemoBtn", onclick: "seedDemo(this)", style: "color:var(--ink-3)", children: "or load demo data \u2192" })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("section", { id: "activationChecklist", class: "pm-panel pm-panel-tight", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "margin-bottom:11px", children: [
        /* @__PURE__ */ jsxDEV("strong", { id: "actTitle", style: "font-size:13.5px;letter-spacing:-.01em", children: "Getting started" }),
        /* @__PURE__ */ jsxDEV("span", { class: "pm-spacer" }),
        /* @__PURE__ */ jsxDEV("span", { id: "actCount", class: "pm-meta", children: "0 of 5 done" }),
        /* @__PURE__ */ jsxDEV("a", { "data-act-dismiss": true, class: "pm-meta", style: "cursor:pointer;color:var(--ink-3);margin-left:12px", children: "Dismiss" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { id: "actPips", class: "pm-pips", style: "margin-bottom:12px" }),
      /* @__PURE__ */ jsxDEV("div", { id: "actSteps", class: "pm-row", style: "gap:7px" }),
      /* @__PURE__ */ jsxDEV("p", { id: "actNext", class: "pm-note", style: "margin:12px 0 0" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "st-grid", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
        /* @__PURE__ */ jsxDEV(Panel, { id: "teachCard", title: "Teach your brand", sub: "Import it from your site, or write it yourself. Everything the generator says starts here.", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "pm-inset", style: "margin-bottom:16px", children: [
            /* @__PURE__ */ jsxDEV("label", { children: "Import from your website" }),
            /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "gap:8px", children: [
              /* @__PURE__ */ jsxDEV("input", { id: "importUrl", placeholder: "https://yourbrand.com", style: "flex:1;min-width:190px;margin:0" }),
              /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn", id: "importBtn", onclick: "importSite()", children: "Read my site" })
            ] }),
            /* @__PURE__ */ jsxDEV("p", { id: "importNote", class: "pm-note", "aria-live": "polite" })
          ] }),
          /* @__PURE__ */ jsxDEV("form", { onsubmit: "return saveBrand(this)", children: [
            /* @__PURE__ */ jsxDEV("label", { for: "f_name", children: "Brand name" }),
            /* @__PURE__ */ jsxDEV("input", { id: "f_name", name: "name", required: true }),
            /* @__PURE__ */ jsxDEV("label", { for: "f_voice", children: "Voice" }),
            /* @__PURE__ */ jsxDEV("input", { id: "f_voice", name: "voice", placeholder: "warm, playful, no jargon" }),
            /* @__PURE__ */ jsxDEV("label", { for: "f_audience", children: "Audience" }),
            /* @__PURE__ */ jsxDEV("input", { id: "f_audience", name: "audience", placeholder: "Cairo cafe-goers 20-35" }),
            /* @__PURE__ */ jsxDEV("label", { for: "f_dont", children: "A rule it must never break (DONT)" }),
            /* @__PURE__ */ jsxDEV("input", { id: "f_dont", name: "dont", placeholder: "never discount below 10%" }),
            /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "margin-top:14px", children: [
              /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-solid", children: "Save brand" }),
              /* @__PURE__ */ jsxDEV("small", { id: "brandLoaded", class: "pill pill-ok", style: "display:none", children: "Brand loaded" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV(
          Panel,
          {
            id: "genCard",
            title: "Generate posts",
            sub: "On-brand drafts, in a batch, in seconds.",
            actions: /* @__PURE__ */ jsxDEV("small", { id: "genHint", class: "pill pill-accent", style: "display:none", children: "Generate your first batch" }),
            children: /* @__PURE__ */ jsxDEV("form", { onsubmit: "return gen(this)", children: [
              /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:12px", children: [
                /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:150px", children: [
                  /* @__PURE__ */ jsxDEV("label", { children: "Platform" }),
                  /* @__PURE__ */ jsxDEV("select", { name: "platform", children: [
                    /* @__PURE__ */ jsxDEV("option", { children: "instagram" }),
                    /* @__PURE__ */ jsxDEV("option", { children: "linkedin" }),
                    /* @__PURE__ */ jsxDEV("option", { children: "tiktok" })
                  ] })
                ] }),
                /* @__PURE__ */ jsxDEV("div", { style: "flex:2;min-width:200px", children: [
                  /* @__PURE__ */ jsxDEV("label", { children: "Goal" }),
                  /* @__PURE__ */ jsxDEV("input", { name: "goal", placeholder: "drive foot traffic this weekend" })
                ] }),
                /* @__PURE__ */ jsxDEV("div", { style: "width:104px", children: [
                  /* @__PURE__ */ jsxDEV("label", { children: "How many" }),
                  /* @__PURE__ */ jsxDEV("input", { type: "number", name: "count", value: "3", min: "1", max: "10" })
                ] })
              ] }),
              /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-accent", id: "genBtn", style: "margin-top:14px", children: "Generate" })
            ] })
          }
        ),
        /* @__PURE__ */ jsxDEV(Panel, { id: "repurposeCard", title: "Repurpose", sub: "One idea \u2192 a tailored post for every channel.", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Paste an idea or post to repurpose" }),
          /* @__PURE__ */ jsxDEV("textarea", { id: "rpSource", placeholder: "e.g. Weekend sale on all coffee beans" }),
          /* @__PURE__ */ jsxDEV("label", { style: "display:block;margin-top:10px", children: "Repurpose to" }),
          /* @__PURE__ */ jsxDEV("div", { id: "rpPlatforms", class: "pm-row", style: "gap:14px;margin:8px 0 14px", children: [
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:6px", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", value: "instagram", checked: true }),
              "instagram"
            ] }),
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:6px", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", value: "linkedin", checked: true }),
              "linkedin"
            ] }),
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:6px", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", value: "tiktok" }),
              "tiktok"
            ] }),
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:6px", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", value: "facebook" }),
              "facebook"
            ] }),
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:6px", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", value: "x" }),
              "x"
            ] }),
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:6px", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", value: "threads" }),
              "threads"
            ] })
          ] }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn", id: "rpBtn", onclick: "repurpose()", children: "Repurpose to selected" })
        ] }),
        /* @__PURE__ */ jsxDEV(Panel, { id: "recurringCard", title: "Recurring content", sub: "Set it once \u2014 it drafts on a schedule and the drafts wait in your review list.", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:10px;margin-bottom:14px", children: [
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Platform" }),
              /* @__PURE__ */ jsxDEV("select", { id: "recPlatform", style: "width:auto;margin:0", children: [
                /* @__PURE__ */ jsxDEV("option", { value: "instagram", children: "instagram" }),
                /* @__PURE__ */ jsxDEV("option", { value: "linkedin", children: "linkedin" }),
                /* @__PURE__ */ jsxDEV("option", { value: "tiktok", children: "tiktok" }),
                /* @__PURE__ */ jsxDEV("option", { value: "facebook", children: "facebook" }),
                /* @__PURE__ */ jsxDEV("option", { value: "x", children: "x" }),
                /* @__PURE__ */ jsxDEV("option", { value: "threads", children: "threads" }),
                /* @__PURE__ */ jsxDEV("option", { value: "telegram", children: "telegram" })
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:170px", children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Goal" }),
              /* @__PURE__ */ jsxDEV("input", { id: "recGoal", placeholder: "weekly promo", style: "margin:0" })
            ] }),
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("label", { children: "How many" }),
              /* @__PURE__ */ jsxDEV("input", { type: "number", id: "recCount", value: "3", min: "1", max: "10", style: "width:76px;margin:0" })
            ] }),
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Cadence" }),
              /* @__PURE__ */ jsxDEV("select", { id: "recCadence", style: "width:auto;margin:0", children: [
                /* @__PURE__ */ jsxDEV("option", { value: "weekly", children: "weekly" }),
                /* @__PURE__ */ jsxDEV("option", { value: "daily", children: "daily" })
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn", id: "recBtn", onclick: "addRecurring()", children: "Schedule" })
          ] }),
          /* @__PURE__ */ jsxDEV("div", { id: "recurringList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "st-rail", children: [
        /* @__PURE__ */ jsxDEV(Panel, { title: "Brand", sub: "Switch the brand everything on this page is about.", children: [
          /* @__PURE__ */ jsxDEV("h3", { id: "activeBrandName", style: "font-size:20px;letter-spacing:-.024em;margin:2px 0 12px", children: "\u2014" }),
          /* @__PURE__ */ jsxDEV("div", { class: "pm-row", children: [
            /* @__PURE__ */ jsxDEV("select", { id: "brandSwitcher", onchange: "switchBrand(this)", style: "flex:1;min-width:150px;margin:0" }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", onclick: "newBrand()", children: "\uFF0B New brand" })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV(Panel, { title: "Brand Brain", sub: "Everything your marketing knows about this brand.", children: [
          /* @__PURE__ */ jsxDEV("div", { id: "facts", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) }),
          /* @__PURE__ */ jsxDEV("hr", { class: "pm-rule" }),
          /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:8px", children: [
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Kind" }),
              /* @__PURE__ */ jsxDEV("select", { id: "factKind", style: "width:auto;margin:0", children: [
                /* @__PURE__ */ jsxDEV("option", { value: "voice", children: "voice" }),
                /* @__PURE__ */ jsxDEV("option", { value: "audience", children: "audience" }),
                /* @__PURE__ */ jsxDEV("option", { value: "offer", children: "offer" }),
                /* @__PURE__ */ jsxDEV("option", { value: "do", children: "do" }),
                /* @__PURE__ */ jsxDEV("option", { value: "dont", children: "dont" }),
                /* @__PURE__ */ jsxDEV("option", { value: "sample", children: "sample" })
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:140px", children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Content" }),
              /* @__PURE__ */ jsxDEV("input", { id: "factContent", placeholder: "add something to the brain", style: "margin:0" })
            ] }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", onclick: "addFact()", children: "Add" })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV(Panel, { title: "Autonomy", sub: "How much rope the system gets before something goes out.", children: [
          /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:10px;font-size:14px;color:var(--ink)", children: [
            /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "approvalToggle", onchange: "saveApproval(this)" }),
            "Require my approval before posts go out"
          ] }),
          /* @__PURE__ */ jsxDEV("div", { id: "policyBox", style: "display:none", children: [
            /* @__PURE__ */ jsxDEV("hr", { class: "pm-rule" }),
            /* @__PURE__ */ jsxDEV("label", { children: "How many approvals a post needs" }),
            /* @__PURE__ */ jsxDEV("select", { id: "approvalsRequired", onchange: "savePolicy()", style: "margin:6px 0 12px", children: [
              /* @__PURE__ */ jsxDEV("option", { value: "1", children: "1 \u2014 one approver signs off" }),
              /* @__PURE__ */ jsxDEV("option", { value: "2", children: "2 \u2014 two different people must sign off" })
            ] }),
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:10px;font-size:14px;color:var(--ink)", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "allowSelfApprove", onchange: "savePolicy()" }),
              "Let people approve their own posts"
            ] }),
            /* @__PURE__ */ jsxDEV("p", { class: "pm-note", children: "Turn this off and whoever submitted a post cannot be the one who approves it." })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV(
      Panel,
      {
        title: "Review & export",
        sub: "Everything this brand has made. Filter it, act on it, take it with you.",
        actions: /* @__PURE__ */ jsxDEV("a", { class: "btn btn-sm", href: "/api/studio/export", children: "Export approved as CSV" }),
        children: [
          /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:10px;margin-bottom:12px", children: [
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Status" }),
              /* @__PURE__ */ jsxDEV("select", { id: "fltStatus", onchange: "render()", style: "width:auto;margin:0", children: [
                /* @__PURE__ */ jsxDEV("option", { value: "all", children: "all statuses" }),
                /* @__PURE__ */ jsxDEV("option", { value: "draft", children: "draft" }),
                /* @__PURE__ */ jsxDEV("option", { value: "pending_review", children: "pending_review" }),
                /* @__PURE__ */ jsxDEV("option", { value: "approved", children: "approved" }),
                /* @__PURE__ */ jsxDEV("option", { value: "rejected", children: "rejected" }),
                /* @__PURE__ */ jsxDEV("option", { value: "ready", children: "ready" }),
                /* @__PURE__ */ jsxDEV("option", { value: "scheduled", children: "scheduled" }),
                /* @__PURE__ */ jsxDEV("option", { value: "published", children: "published" }),
                /* @__PURE__ */ jsxDEV("option", { value: "failed", children: "failed" })
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Platform" }),
              /* @__PURE__ */ jsxDEV("select", { id: "fltPlatform", onchange: "render()", style: "width:auto;margin:0", children: [
                /* @__PURE__ */ jsxDEV("option", { value: "all", children: "all platforms" }),
                /* @__PURE__ */ jsxDEV("option", { value: "instagram", children: "instagram" }),
                /* @__PURE__ */ jsxDEV("option", { value: "linkedin", children: "linkedin" }),
                /* @__PURE__ */ jsxDEV("option", { value: "tiktok", children: "tiktok" }),
                /* @__PURE__ */ jsxDEV("option", { value: "facebook", children: "facebook" }),
                /* @__PURE__ */ jsxDEV("option", { value: "x", children: "x" }),
                /* @__PURE__ */ jsxDEV("option", { value: "threads", children: "threads" })
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:160px", children: [
              /* @__PURE__ */ jsxDEV("label", { children: "Search" }),
              /* @__PURE__ */ jsxDEV("input", { id: "fltSearch", placeholder: "search post text", oninput: "render()", style: "margin:0" })
            ] })
          ] }),
          /* @__PURE__ */ jsxDEV("div", { id: "bulkBar", class: "pm-inset", style: "display:none;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px", children: [
            /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:7px;color:var(--ink)", children: [
              /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "selectAll", onchange: "toggleAll(this)" }),
              "Select all (filtered)"
            ] }),
            /* @__PURE__ */ jsxDEV("span", { id: "selCount", class: "pm-meta" }),
            /* @__PURE__ */ jsxDEV("span", { class: "pm-spacer" }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", id: "bulkApprove", onclick: "bulk('approve')", style: "display:none", children: "Approve selected" }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", id: "bulkReject", onclick: "bulk('reject')", style: "display:none", children: "Reject selected" }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm btn-danger", onclick: "bulk('delete')", children: "Delete selected" })
          ] }),
          /* @__PURE__ */ jsxDEV("div", { id: "posts", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) })
        ]
      }
    )
  ] }),
  /* @__PURE__ */ jsxDEV(Footer, { compact: true }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc(): the shared FULL escaper (& < > " ') from src/ui/design.tsx, injected
      // once in <head>. Rows here are drawn client-side, so it is the whole defence.
      var activeBrandId=null;
      async function loadBrands(){
        const [lr,ar]=await Promise.all([fetch('/api/brand/list'),fetch('/api/brand')]);
        if(!lr.ok||!ar.ok) return;
        const {brands}=await lr.json(); const {brand}=await ar.json();
        activeBrandId=brand?brand.id:null;
        document.getElementById('activeBrandName').textContent=brand?brand.name:'No brand yet';
        const sel=document.getElementById('brandSwitcher');
        sel.innerHTML=(brands||[]).map(b=>
          '<option value="'+esc(b.id)+'"'+(activeBrandId===b.id?' selected':'')+'>'+esc(b.name)+'</option>').join('');
      }
      async function switchBrand(el){
        const brandId=el.value; if(!brandId) return;
        await fetch('/api/brand/active',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({brandId})});
        location.reload();
      }
      async function newBrand(){
        const name=window.prompt('New brand name'); if(!name) return;
        const r=await fetch('/api/brand',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        location.reload();
      }
      async function loadFacts(){
        // A placeholder that never resolves is its own kind of lie, so a failed read
        // replaces it with a sentence rather than leaving the skeleton breathing.
        const r=await fetch('/api/brand');
        if(!r.ok){ document.getElementById('facts').innerHTML='<p class="pm-note">Could not load the brain \u2014 refresh to try again.</p>'; return; }
        const {brand,facts}=await r.json(); activeBrandId=brand?brand.id:activeBrandId;
        // data-* + the delegated listener below, never an id spliced into an inline
        // onclick: there the value passes through TWO decoders (HTML attribute parser,
        // then JS parser), so an escaped quote decodes back into a real one.
        document.getElementById('facts').innerHTML=(facts||[]).map(f=>
          '<div class="st-fact">'
          +'<span class="st-kind">'+esc(f.kind)+'</span>'
          +'<input id="fc_'+esc(f.id)+'" style="flex:1;min-width:140px;margin:0" value="'+esc(f.content)+'">'
          +'<button type="button" class="btn btn-sm" data-fact-act="save" data-fact-id="'+esc(f.id)+'">Save</button>'
          +'<button type="button" class="btn btn-sm btn-danger" data-fact-act="del" data-fact-id="'+esc(f.id)+'">Delete</button>'
          +'</div>').join('') || '<p class="pm-note">No facts yet \u2014 add one below.</p>';
      }
      document.getElementById('facts').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-fact-act]'):null;
        if(!b) return;
        if(b.dataset.factAct==='save') saveFact(b.dataset.factId);
        else deleteFact(b.dataset.factId);
      });
      async function saveFact(id){
        const content=document.getElementById('fc_'+id).value;
        await fetch('/api/brand/facts/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({content})});
        await loadFacts();
      }
      async function deleteFact(id){
        await fetch('/api/brand/facts/'+id,{method:'DELETE'});
        await loadFacts();
      }
      async function addFact(){
        if(!activeBrandId){alert('Create a brand first');return;}
        const kind=document.getElementById('factKind').value;
        const content=document.getElementById('factContent').value;
        if(!content) return;
        const r=await fetch('/api/brand/'+activeBrandId+'/facts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind,content})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        document.getElementById('factContent').value='';
        await loadFacts();
      }
      async function saveBrand(f){ event.preventDefault();
        const d=Object.fromEntries(new FormData(f).entries());
        d.donts=d.dont?[d.dont]:[]; delete d.dont;
        const r=await fetch('/api/brand',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
        alert(r.ok?'Brand saved':'error'); return false; }
      function scrollToTeach(){ var el=document.getElementById('teachCard'); if(el) el.scrollIntoView({behavior:'smooth'}); }
      async function seedDemo(el){
        if(el){ el.style.pointerEvents='none'; el.textContent='Loading demo\u2026'; }
        try{
          const r=await fetch('/api/account/seed-demo',{method:'POST'});
          if(!r.ok){ const j=await r.json().catch(function(){return {};}); alert(j.error||'Could not load demo data'); if(el){ el.style.pointerEvents=''; el.textContent='or load demo data \u2192'; } return; }
          location.reload();
        }catch(e){ alert('Could not load demo data'); if(el){ el.style.pointerEvents=''; el.textContent='or load demo data \u2192'; } }
      }
      async function importSite(fromHero){
        var urlEl=fromHero?document.getElementById('heroImportUrl'):document.getElementById('importUrl');
        var btn=fromHero?document.getElementById('heroImportBtn'):document.getElementById('importBtn');
        var note=fromHero?document.getElementById('heroImportNote'):document.getElementById('importNote');
        const url=urlEl.value.trim();
        if(!url){alert('Paste your website URL first');return;}
        const label=btn.textContent;
        btn.disabled=true; btn.textContent='Reading\u2026'; note.textContent='Reading your site \u2014 this can take 10-20s\u2026';
        try{
          const r=await fetch('/api/brand/import',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url})});
          const j=await r.json();
          if(!r.ok){note.textContent=''; alert(j.error||'Could not read that site'); return;}
          const p=j.proposal||{};
          if(p.name) document.getElementById('f_name').value=p.name;
          if(p.voice) document.getElementById('f_voice').value=p.voice;
          if(p.audience) document.getElementById('f_audience').value=p.audience;
          if(p.donts&&p.donts.length){ const dont=document.querySelector('[name="dont"]'); if(dont) dont.value=p.donts.join('; '); }
          note.textContent='Draft from your site \u2014 review & edit, then Save brand.';
          if(fromHero){ scrollToTeach(); document.getElementById('importNote').textContent='Draft from your site \u2014 review & edit, then Save brand.'; }
        }catch(e){ note.textContent=''; alert('Could not read that site'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      // Each activation step deep-links to where it actually gets done. The map is a
      // CLIENT constant keyed by the step's stable key \u2014 never a value spliced from the
      // API \u2014 so a target can never carry injected markup.
      var ACT_TARGET={brand:'#teachCard',facts:'#teachCard',generate:'#genCard',publish:'/queue',results:'/dashboard'};
      // Guided once, not nagged forever: a dismissal is remembered per browser so a
      // power user who closed the checklist doesn't see it every visit.
      function actDismissed(){ try{ return localStorage.getItem('pushOnboardDone')==='1'; }catch(e){ return false; } }
      async function loadActivation(){
        try{
          const r=await fetch('/api/studio/activation'); if(!r.ok) return;
          const {steps,complete,total}=await r.json();
          // FIRST-RUN vs RETURNING. The big import hero exists to do one thing \u2014 learn a
          // brand from a URL \u2014 so it yields the moment a brand exists; a returning user
          // with a brand lands straight in the working studio.
          var brandDone=(steps.find(function(s){return s.key==='brand';})||{}).done;
          document.getElementById('firstRunHero').style.display=brandDone?'none':'block';
          // The checklist retires once the account is activated (every step done) OR the
          // user dismissed it \u2014 otherwise it keeps carrying them to the next step.
          var wrap=document.getElementById('activationChecklist');
          var allDone=(complete>=total);
          wrap.style.display=(allDone||actDismissed())?'none':'block';
          document.getElementById('actCount').textContent=complete+' of '+total+' done';
          document.getElementById('actPips').innerHTML=steps.map(function(s){
            return '<span class="pm-pip'+(s.done?' on':'')+'"></span>';
          }).join('');
          // State in FORM as well as colour: the glyph changes, not just the hue, so
          // "done" survives greyscale and colour-blindness. Each chip is a button that
          // deep-links via data-act-go (delegated below), never an inline handler with a
          // spliced value.
          document.getElementById('actSteps').innerHTML=steps.map(function(s){
            var tgt=ACT_TARGET[s.key]||'#teachCard';
            return '<button type="button" class="st-chip'+(s.done?' done':'')+'" data-act-go="'+esc(tgt)+'">'
              +(s.done?'\u2713':'\u25CB')+esc(s.label)+'</button>';
          }).join('');
          // The single next thing to do, foregrounded and deep-linked. This is what keeps
          // a taught-but-not-yet-generated account pointed at "Generate posts".
          var next=steps.find(function(s){return !s.done;});
          var nudge=document.getElementById('actNext');
          if(next){
            var ntgt=ACT_TARGET[next.key]||'#teachCard';
            nudge.innerHTML='<strong style="color:var(--ink-2);font-weight:600">Next</strong> \u2192 '
              +'<a data-act-go="'+esc(ntgt)+'" style="color:var(--accent-ink);font-weight:600;cursor:pointer">'
              +esc(next.label)+'</a>';
          } else { nudge.textContent=''; }
        }catch(e){}
      }
      // One delegated listener for the whole checklist: dismiss, or follow a step's
      // deep-link (in-page scroll for a #target, navigation otherwise).
      document.getElementById('activationChecklist').addEventListener('click',function(ev){
        var t=ev.target&&ev.target.closest?ev.target.closest('[data-act-go],[data-act-dismiss]'):null;
        if(!t) return;
        if(t.hasAttribute('data-act-dismiss')){
          try{ localStorage.setItem('pushOnboardDone','1'); }catch(e){}
          document.getElementById('activationChecklist').style.display='none';
          return;
        }
        var go=t.getAttribute('data-act-go'); if(!go) return;
        if(go.charAt(0)==='#'){ var el=document.querySelector(go); if(el) el.scrollIntoView({behavior:'smooth'}); }
        else location.href=go;
      });
      async function prefillBrand(){ const r=await fetch('/api/brand'); if(!r.ok) return;
        const {brand,facts}=await r.json(); if(!brand) return;
        document.getElementById('f_name').value=brand.name||'';
        const first=(k)=>{const m=(facts||[]).find(x=>x.kind===k);return m?m.content:'';};
        document.getElementById('f_voice').value=first('voice');
        document.getElementById('f_audience').value=first('audience');
        document.getElementById('brandLoaded').style.display='inline'; }
      async function loadApproval(){ const r=await fetch('/api/settings'); if(!r.ok) return;
        const s=await r.json(); document.getElementById('approvalToggle').checked=!!s.social_requires_approval;
        // Defaults are today's behaviour (1 / allowed), so an account that never opens
        // this sees exactly what it always saw.
        document.getElementById('approvalsRequired').value=String(s.approvals_required||1);
        document.getElementById('allowSelfApprove').checked=s.allow_self_approve!==false; }
      async function saveApproval(el){ await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({social_requires_approval:el.checked})}); }
      // The threshold is sent as a NUMBER: the route validates strictly against {1,2}
      // and refuses a string, because coercing a value that means nothing is how a 0
      // ("no signatures required") reaches a shipping control.
      async function savePolicy(){
        var payload={
          approvals_required:Number(document.getElementById('approvalsRequired').value),
          allow_self_approve:document.getElementById('allowSelfApprove').checked
        };
        const r=await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok){ alert((await r.json().catch(function(){return {};})).error||'could not save the approval policy'); await loadApproval(); }
      }
      async function gen(f){ event.preventDefault();
        const btn=document.getElementById('genBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Generating\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries()); d.count=Number(d.count);
          const r=await fetch('/api/studio/generate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          if(!r.ok){alert((await r.json()).error);return false;} await load(); return false;
        } finally { btn.disabled=false; btn.textContent=label; } }
      var __posts=[];
      // Has the posts fetch actually ANSWERED? An empty list and an unanswered fetch
      // look identical in __posts, and they mean opposite things to the reader.
      var __postsLoaded=false;
      // Review decisions (approve/reject, single and bulk) need approver+. Default to
      // false so the controls are never flashed to someone who cannot use them; the
      // API is the real gate either way \u2014 this only stops offering a guaranteed 403.
      var __canReview=false;
      // Submitting for review is an authoring action the API gates at editor+.
      var __canEdit=false;
      // Who I am, for "is this comment mine?". Compared by EMAIL because that is what
      // the comments API returns as the author (resolved server-side from this
      // tenant's own member list). Offering a Delete the API would 403 is the only
      // thing this affects \u2014 the route re-checks authorship on every call.
      var __meEmail='';
      var __isAdmin=false;
      async function loadRole(){
        try{
          const r=await fetch('/api/account'); if(!r.ok) return;
          const a=await r.json();
          __canReview=['approver','admin','owner'].indexOf(a.role)>=0;
          __canEdit=['editor','approver','admin','owner'].indexOf(a.role)>=0;
          __isAdmin=['admin','owner'].indexOf(a.role)>=0;
          __meEmail=a.email||'';
          document.getElementById('bulkApprove').style.display=__canReview?'':'none';
          document.getElementById('bulkReject').style.display=__canReview?'':'none';
          // The Audit tab lives in the shared toolbar now, so its admin+ reveal lives
          // with it (loadNavRole in src/ui/design.tsx) \u2014 one owner, and it behaves the
          // same on every page that renders the toolbar rather than only on this one.
          // The approval POLICY is an admin+ setting (the API enforces it); revealed
          // the same way every other role-gated control on this page is.
          var pb=document.getElementById('policyBox');
          if(pb) pb.style.display=__isAdmin?'block':'none';
          render();
        }catch(e){}
      }
      // reviewer/submitter ids -> emails, so provenance reads "Approved by ameer@\u2026"
      // rather than a raw uuid. Viewer+ can read the member list, and a 403/absent
      // member simply leaves the id unresolved rather than breaking the row.
      // Prototype-free: a lookup keyed by an id must never resolve to Object.prototype
      // members ("constructor", "toString") for an id that simply is not in the map.
      var __emailById=Object.create(null);
      async function loadMemberEmails(){
        try{
          const r=await fetch('/api/team'); if(!r.ok) return;
          const {members}=await r.json();
          (members||[]).forEach(function(m){ __emailById[m.id]=m.email; });
          render();
        }catch(e){}
      }
      function whenLabel(ms){
        if(!ms) return '';
        try{ return new Date(ms).toLocaleString(undefined,{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}); }
        catch(e){ return ''; }
      }
      // One compact line, only when the post actually carries a RECORDED VERDICT.
      //
      // The verb comes from review_decision (migration 0021), NEVER from the current
      // status. Inferring it from status was wrong the moment the post moved on: a
      // resubmitted post rendered its REJECTION note as approval commentary
      // ("Approved by alice@\u2026 \xB7 off brand, too salesy") to the very person deciding
      // whether to re-review it, and a rejected\u2192ready post showed no provenance at
      // all despite carrying a reviewer, a timestamp and a note.
      //
      // NULL renders NOTHING. It is a legitimate value on every never-reviewed post
      // and on every row written before 0021, and it means exactly "no recorded
      // decision" \u2014 guessing a verdict for it would reintroduce the bug the column
      // exists to kill. Note the guard is on the DECISION, not on reviewed_at.
      function provenance(p){
        if(p.review_decision!=='approved'&&p.review_decision!=='rejected') return '';
        var who=__emailById[p.reviewed_by]||'a reviewer';
        var verb=(p.review_decision==='rejected')?'Rejected by ':'Approved by ';
        return '<div class="pm-meta" style="margin-top:5px">'
          +verb+esc(who)+' \xB7 '+esc(whenLabel(p.reviewed_at))
          +(p.review_note?' \xB7 '+esc(p.review_note):'')+'</div>';
      }
      // --- Publish failure ---------------------------------------------------
      // The cron half of this already works: a failing post backs off and, after five
      // consecutive failures, moves to the terminal \`failed\` status instead of squatting
      // on one of the cron's 200 slots forever. That fix is only worth anything if a
      // HUMAN finds out \u2014 the causes (revoked bot token, deleted channel, disconnected
      // connector) are permanent by construction and only a person repairs them.
      //
      // MUST MATCH MAX_PUBLISH_ATTEMPTS (src/publish/failure.ts). Written as a literal
      // rather than interpolated, because this <script> is author-written with no server
      // data spliced into it and that is the property that makes it safe. A UI test
      // asserts the two agree, so raising the budget without touching the UI fails there.
      var __maxAttempts=5;
      // A post the publisher GAVE UP on.
      //
      // The error text is the point: "Forbidden: bot was kicked from the channel chat"
      // tells the reader exactly what to go and fix, so it is shown in full rather than
      // hidden behind a detail toggle. Calm treatment on purpose \u2014 an accent rule and a
      // label, not a red alarm. This is a page a marketing manager reads daily, and a
      // problem state that shouts is one they learn to scroll past.
      //
      // ESCAPED, INCLUDING INTO THE title ATTRIBUTE. \`publish_last_error\` originates in a
      // THIRD-PARTY API response, so it is attacker-influenceable text: a compromised or
      // hostile channel can answer with markup. sanitizeError() redacts CREDENTIALS at
      // the write choke point \u2014 it is not an HTML sanitiser, and these rows are drawn
      // client-side where Hono's JSX auto-escaping never runs. esc() is the whole
      // defence, and in an attribute it is a bare QUOTE, not a tag, that breaks out.
      function failureHtml(p){
        if(p.status!=='failed') return '';
        // A failed post with no recorded reason (a pre-0027 row, or a connector that
        // returned nothing) must still say something \u2014 a blank reads as missing data.
        var err=p.publish_last_error||'no error detail was recorded';
        var n=Number(p.publish_attempts)||0;
        // Calm treatment on purpose \u2014 a tinted inset and a weighted label, not a red
        // alarm. The accent rail is the signal gold: a failed-but-retryable post is the
        // "needs you" state, which is exactly what the one accent is spent on.
        return '<div class="st-fail" style="border-left:3px solid var(--accent)">'
          +'<div style="font-size:11.5px;font-weight:660;letter-spacing:.02em;color:var(--bad)">PUBLISHING FAILED'
            +(n?' \xB7 gave up after '+n+' of '+__maxAttempts+' attempts':'')
            +(p.publish_failed_at?' \xB7 '+esc(whenLabel(p.publish_failed_at)):'')
          +'</div>'
          +'<div title="'+esc(err)+'" style="font-size:13px;margin-top:4px;word-break:break-word">'
            +esc(err)+'</div>'
          +'</div>';
      }
      // A post PART-WAY through the backoff ladder is still \`scheduled\`, so without this
      // it renders identically to one publishing normally \u2014 which is exactly the
      // invisibility that let the original outage run. It has already failed at least
      // once; say so, and say when it will try again.
      function backoffHtml(p){
        if(p.status!=='scheduled') return '';
        var n=Number(p.publish_attempts)||0;
        if(n<1) return '';
        return '<div style="font-size:12px;color:var(--warn);margin-top:5px">'
          +'\u21BB Retrying \u2014 attempt '+(n+1)+' of '+__maxAttempts
          +(p.publish_next_attempt_at?' \xB7 next try '+esc(whenLabel(p.publish_next_attempt_at)):'')
          +(p.publish_last_error?' \xB7 '+esc(p.publish_last_error):'')
          +'</div>';
      }
      // Status as a PILL, and the pill carries its state in form (glyph + weight) as
      // well as colour, so it survives greyscale. \`failed\` is the one status on this
      // page that needs an ACTION from the reader, so it is the only loud one.
      function statusLabel(p){
        var tone=p.status==='failed'?'pill-bad'
          :(p.status==='published'||p.status==='approved'?'pill-ok'
          :(p.status==='pending_review'||p.status==='scheduled'?'pill-warn':''));
        return '<span class="pill '+tone+'">'+esc(p.status)+'</span>';
      }
      // Retry is approver+ \u2014 the SAME gate /schedule and /publish use, because the effect
      // is the same: it re-arms autonomous publication to a real channel. Revealed by the
      // shared __canReview read, so there is exactly one role mechanism on this page. The
      // server is the real control; this only avoids offering a guaranteed 403.
      //
      // data-* + the delegated listener below, never an id spliced into an inline
      // onclick: an escaped id there passes through TWO decoders (HTML attribute parser,
      // then JS parser), so &#39; decodes back into a real quote and breaks out.
      function retryButton(p){
        if(!__canReview||p.status!=='failed') return '';
        return '<button type="button" class="btn btn-sm retryPub" data-post-id="'+esc(p.id)+'">\u21BB Retry publish</button>';
      }
      // Success puts the post back in \`scheduled\` (retryFailedPublish resets the attempt
      // budget and re-stamps scheduled_at), so a reload is what repaints the row honestly
      // \u2014 including its now-cleared error.
      //
      // 403 and 409 both carry the ACTUAL reason ("only a failed post can be retried \u2014
      // this one is published", "insufficient role"); showing a generic failure instead
      // would throw away the one sentence that tells the user what happened.
      // The try/catch deliberately wraps ONLY the request. Putting load() inside it too
      // would report "could not retry" for a retry that actually landed and merely hit a
      // hiccup refreshing the list \u2014 telling someone their fix failed when it worked is
      // worse than telling them nothing.
      async function retryPublish(id,btn){
        if(btn) btn.disabled=true;
        try{
          try{
            const r=await fetch('/api/studio/posts/'+encodeURIComponent(id)+'/retry-publish',{method:'POST'});
            const j=await r.json().catch(function(){return {};});
            if(!r.ok) alert(j.error||('could not retry this post ('+r.status+')'));
          }catch(e){ alert('could not reach the server to retry this post'); }
          await load();
        } finally { if(btn) btn.disabled=false; }
      }
      // --- Review rounds (comment thread) ------------------------------------
      // Threads are loaded LAZILY, on first open. Fetching one per post on every
      // studio load would be an N+1 against a list that is usually skimmed, not read.
      // Prototype-free maps: an unknown post id must resolve to nothing, not to
      // Object.prototype.constructor.
      var __threads=Object.create(null);
      var __threadOpen=Object.create(null);
      function threadHtml(postId){
        var rows=__threads[postId];
        // Same placeholder shape as every other list on the product, so 'still
        // loading' looks like one thing wherever the reader meets it.
        if(!rows) return skelHtml(2);
        var body=rows.map(function(c){
          var decision=(c.kind==='decision');
          // A decision is a different KIND of event from a remark, so it reads
          // differently: accented rule, the verdict in the label. Everything else
          // stays plain \u2014 this is a page a marketing manager reads daily.
          var who=c.author_email?esc(c.author_email):'the system';
          var mine=(!!c.author_email&&c.author_email===__meEmail);
          return '<div class="st-cmt'+(decision?' decision':'')+'">'
            +'<div class="pm-meta">'
              +(decision?'<b style="color:var(--accent-ink)">decision</b> \xB7 ':'')
              +who+' \xB7 '+esc(relTime(c.created_at))
              +((mine||__isAdmin)?' \xB7 <button type="button" class="btn btn-sm btn-quiet cmtDel" data-comment-id="'+esc(c.id)+'" data-post-id="'+esc(c.post_id)+'" style="color:var(--bad);padding:0 2px">delete</button>':'')
            +'</div>'
            +'<div style="white-space:pre-wrap;margin-top:3px;font-size:14px">'+esc(c.body)+'</div>'
            +'</div>';
        }).join('') || '<div class="pm-note">No comments yet \u2014 start the conversation.</div>';
        return body+(__canEdit
          ? '<div style="display:flex;gap:6px;margin-top:8px">'
            +'<input class="cmtInput" data-post-id="'+esc(postId)+'" placeholder="Add a comment\u2026" style="flex:1;margin:0">'
            +'<button type="button" class="btn btn-sm cmtSend" data-post-id="'+esc(postId)+'">Comment</button>'
            +'</div>'
          : '');
      }
      // Coarse on purpose: "2h ago" is what a reader of a thread needs, not a clock.
      function relTime(ms){
        var diff=Date.now()-(Number(ms)||0);
        if(diff<60000) return 'just now';
        var mins=Math.floor(diff/60000); if(mins<60) return mins+'m ago';
        var hrs=Math.floor(mins/60); if(hrs<24) return hrs+'h ago';
        return Math.floor(hrs/24)+'d ago';
      }
      function paintThread(postId){
        var box=document.getElementById('cmt_'+postId);
        if(box) box.innerHTML=threadHtml(postId);
      }
      async function loadThread(postId){
        try{
          const r=await fetch('/api/studio/posts/'+encodeURIComponent(postId)+'/comments');
          if(!r.ok) return;
          const {comments}=await r.json();
          __threads[postId]=comments||[];
        }catch(e){ __threads[postId]=[]; }
        paintThread(postId);
      }
      async function sendComment(postId,input){
        var body=(input.value||'').trim();
        if(!body) return;
        input.disabled=true;
        try{
          const r=await fetch('/api/studio/posts/'+encodeURIComponent(postId)+'/comments',
            {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({body:body})});
          if(!r.ok){alert((await r.json().catch(function(){return {};})).error||'error');return;}
          input.value='';
          await loadThread(postId);
        } finally { input.disabled=false; }
      }
      async function removeComment(commentId,postId){
        if(!confirm('Delete this comment?')) return;
        const r=await fetch('/api/studio/comments/'+encodeURIComponent(commentId),{method:'DELETE'});
        if(!r.ok){alert((await r.json().catch(function(){return {};})).error||'error');return;}
        await loadThread(postId);
      }
      // ONE delegated listener for the whole list, not inline onclick handlers with
      // ids spliced in. An inline handler puts the id through TWO decoders \u2014 the HTML
      // attribute parser runs before the JS parser, so an esc()'d quote (&#39;)
      // decodes back into a real quote and breaks out of the JS string literal. A
      // data-* attribute is a single context and dataset returns it already decoded.
      // (Same reasoning as the notifications bell.)
      document.getElementById('posts').addEventListener('click',function(ev){
        var t=ev.target; if(!t||!t.closest) return;
        var toggle=t.closest('.cmtToggle');
        if(toggle&&toggle.dataset.postId){
          var pid=toggle.dataset.postId;
          __threadOpen[pid]=!__threadOpen[pid];
          var box=document.getElementById('cmt_'+pid);
          if(box) box.style.display=__threadOpen[pid]?'block':'none';
          if(__threadOpen[pid]&&!__threads[pid]){ paintThread(pid); loadThread(pid); }
          return;
        }
        var send=t.closest('.cmtSend');
        if(send&&send.dataset.postId){
          var box2=document.getElementById('cmt_'+send.dataset.postId);
          var input=box2?box2.querySelector('.cmtInput'):null;
          if(input) sendComment(send.dataset.postId,input);
          return;
        }
        var del=t.closest('.cmtDel');
        if(del&&del.dataset.commentId){ removeComment(del.dataset.commentId,del.dataset.postId||''); return; }
        // Retry publish rides the SAME delegated listener, for the same reason: the id
        // travels in a data-* attribute and dataset hands it back already decoded.
        var rp=t.closest('.retryPub');
        if(rp&&rp.dataset.postId) retryPublish(rp.dataset.postId,rp);
      });
      // Enter sends, so a reply does not need a mouse.
      document.getElementById('posts').addEventListener('keydown',function(ev){
        if(ev.key!=='Enter') return;
        var t=ev.target; if(!t||!t.classList||!t.classList.contains('cmtInput')) return;
        ev.preventDefault();
        if(t.dataset.postId) sendComment(t.dataset.postId,t);
      });
      async function submitForReview(id){
        const r=await fetch('/api/studio/posts/'+id+'/submit',{method:'POST'});
        if(!r.ok){alert((await r.json().catch(function(){return {};})).error||'error');return;}
        await load(); }
      function filtered(){
        var st=document.getElementById('fltStatus').value;
        var pf=document.getElementById('fltPlatform').value;
        var q=(document.getElementById('fltSearch').value||'').toLowerCase();
        return __posts.filter(function(p){
          if(st!=='all' && p.status!==st) return false;
          if(pf!=='all' && p.platform!==pf) return false;
          if(q && String(p.body||'').toLowerCase().indexOf(q)===-1) return false;
          return true;
        });
      }
      function render(){
        var list=filtered();
        document.getElementById('bulkBar').style.display=__posts.length?'flex':'none';
        document.getElementById('selectAll').checked=false;
        // EVERY control on this row now carries its id in a data-* attribute read by
        // the one delegated listener below. An id spliced into an inline onclick passes
        // through TWO decoders (HTML attribute parser, then JS parser), so an escaped
        // quote decodes back into a real one \u2014 the trap that kept two pages on a
        // deliberately weaker escaper until this refactor.
        document.getElementById('posts').innerHTML=list.map(p=>
          // id= is what makes a notification's /app#post-<id> deep link land on the
          // right post. Escaped: it goes into a quoted attribute.
          '<article id="post-'+esc(p.id)+'" class="st-post">'
          +'<div class="st-post-hd">'
            +'<input type="checkbox" class="selbox" value="'+esc(p.id)+'" onchange="updateSel()" aria-label="select post">'
            +'<span class="pill">'+esc(p.platform)+'</span>'+statusLabel(p)
          +'</div>'+provenance(p)
          // The editor is clipped to ~3 lines too, and a writer editing a long post
          // was scrolling inside a 74px box. Same disclosure, same button, same
          // listener \u2014 but a textarea keeps its own scrollbar and its drag handle, so
          // the toggle moves its HEIGHT rather than masking the overflow away.
          +'<div class="pm-clamp">'
            +'<textarea data-clamp-body id="b_'+esc(p.id)+'">'+esc(p.body)+'</textarea>'
            +clampToggle('b_'+p.id,'Expand the editor','Collapse the editor')
          +'</div>'
          // Why it failed, or that it is mid-backoff. Exactly one of these can render
          // (they key off different statuses), and both are silent for a healthy post.
          +failureHtml(p)+backoffHtml(p)
          +(p.image_key?'<img src="/media/'+encodeURIComponent(p.image_key)+'" alt="Generated image for this post" style="max-width:100%;border-radius:var(--r-inner);margin:8px 0">':'')
          +'<div class="st-acts">'
          // Approve AND Reject are both review decisions the API gates at approver+.
          // Showing either to an editor would only hand them a 403.
          +(__canReview
            ? '<button type="button" class="btn btn-sm" data-act="approve" data-id="'+esc(p.id)+'">Approve</button>'
              +'<button type="button" class="btn btn-sm btn-danger" data-act="reject" data-id="'+esc(p.id)+'">Reject</button>'
            : '')
          // Only a draft or a rejected post can legally be submitted (the API
          // 409s on anything else), so the control appears only where it works.
          +(__canEdit && (p.status==='draft'||p.status==='rejected')
            ? '<button type="button" class="btn btn-sm" data-act="submit" data-id="'+esc(p.id)+'">Submit for review</button>'
            : '')
          // The way back out of the terminal state, for the person who just read the
          // error above and fixed its cause. Approver+, failed posts only.
          +retryButton(p)
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="vary3" data-id="'+esc(p.id)+'">Variations \xD73</button>'
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="vary1" data-id="'+esc(p.id)+'">Regenerate</button>'
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="repurpose" data-id="'+esc(p.id)+'">\u2194 Repurpose</button>'
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="publish" data-id="'+esc(p.id)+'">Publish now</button>'
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="image" data-id="'+esc(p.id)+'">Make image</button>'
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="scroll" data-id="'+esc(p.id)+'">Send to Scroll</button>'
          +'<button type="button" class="btn btn-sm btn-quiet" data-act="syncscroll" data-id="'+esc(p.id)+'">\u21BA Sync Scroll sales</button>'
          // Review rounds. Collapsed by default so the list stays skimmable.
          +'<button type="button" class="btn btn-sm btn-quiet cmtToggle" data-post-id="'+esc(p.id)+'">Comments</button>'
          +'<span class="pm-spacer"></span>'
          +'<input type="datetime-local" id="sch_'+esc(p.id)+'" style="width:auto;margin:0">'
          +'<button type="button" class="btn btn-sm" data-act="schedule" data-id="'+esc(p.id)+'">Schedule</button>'
          +'<button type="button" class="btn btn-sm btn-danger" data-act="delete" data-id="'+esc(p.id)+'">Delete</button>'
          +'</div>'
          // Re-render keeps an already-open thread open (and its loaded rows), so a
          // reply does not collapse the conversation you are having.
          +'<div id="cmt_'+esc(p.id)+'" style="'+(__threadOpen[p.id]?'':'display:none')+'">'
            +(__threadOpen[p.id]?threadHtml(p.id):'')+'</div>'
          +'</article>').join('') || (!__postsLoaded
            // render() runs BEFORE load() answers (loadRole and loadMemberEmails both
            // call it), so without this gate the page claimed "Nothing made yet" to an
            // account full of posts, for as long as the fetch took. A skeleton says
            // "still loading"; only the gate can say "there is nothing".
            ? skelHtml(3)
            : (__posts.length
              ? '<div class="pm-empty"><strong>No posts match your filters</strong>Widen the status or platform filter, or clear the search.</div>'
              : '<div class="pm-empty"><strong>Nothing made yet</strong>Fill in a goal above and hit Generate \u2014 you will have a batch of on-brand drafts in seconds.</div>'));
        clampSync(document.getElementById('posts'));
        updateSel();
        focusHash();
      }
      // ONE delegated listener for every row action, so no id ever travels through an
      // inline handler. dataset hands the value back already decoded \u2014 a single context.
      var __ACTS={
        approve:function(id){ save(id,'approved'); },
        reject:function(id){ save(id,'rejected'); },
        submit:submitForReview,
        vary3:function(id){ variations(id,3); },
        vary1:function(id){ variations(id,1); },
        repurpose:repurposePost,
        publish:publishNow,
        image:makeImage,
        scroll:toScroll,
        syncscroll:syncScroll,
        schedule:scheduleAt,
        'delete':delPost
      };
      document.getElementById('posts').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-act]'):null;
        if(!b||!b.dataset.id) return;
        // Prototype-free lookup: an unknown action must resolve to nothing, never to
        // Object.prototype.constructor.
        var fn=Object.prototype.hasOwnProperty.call(__ACTS,b.dataset.act)?__ACTS[b.dataset.act]:null;
        if(fn) fn(b.dataset.id);
      });
      // Posts render AFTER the page loads, so the browser's native #hash scroll has
      // already given up by the time the target exists. Re-run it once rows are in.
      // Uses getElementById, not a CSS selector, so an id containing selector
      // metacharacters can never be interpreted as a query.
      var __hashDone=false;
      function focusHash(){
        if(__hashDone) return;
        var h=(location.hash||'').replace(/^#/,'');
        if(!h||h.indexOf('post-')!==0) return;
        var el=document.getElementById(h);
        if(!el) return;
        __hashDone=true;
        el.scrollIntoView({behavior:'smooth',block:'center'});
        el.style.outline='2px solid var(--accent)';
        el.style.borderRadius='var(--r-inner)';
      }
      function updateSel(){
        var boxes=Array.prototype.slice.call(document.querySelectorAll('.selbox'));
        var n=boxes.filter(function(b){return b.checked;}).length;
        document.getElementById('selCount').textContent=n?(n+' selected'):'';
      }
      function toggleAll(el){
        document.querySelectorAll('.selbox').forEach(function(b){ b.checked=el.checked; });
        updateSel();
      }
      function selectedIds(){
        return Array.prototype.slice.call(document.querySelectorAll('.selbox'))
          .filter(function(b){return b.checked;}).map(function(b){return b.value;});
      }
      async function bulk(action){
        var ids=selectedIds();
        if(!ids.length){alert('Select at least one post');return;}
        if(action==='delete' && !confirm('Delete '+ids.length+' post(s)? This cannot be undone.')) return;
        var r=await fetch('/api/studio/posts/bulk',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ids,action})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        await load();
      }
      async function delPost(id){
        if(!confirm('Delete this post? This cannot be undone.')) return;
        var r=await fetch('/api/studio/posts/'+id,{method:'DELETE'});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        await load();
      }
      async function load(){ const r=await fetch('/api/studio/posts'); const {posts}=await r.json();
        __posts=posts||[]; __postsLoaded=true; render();
        var hint=document.getElementById('genHint'); if(hint) hint.style.display=__posts.length?'none':'inline';
        loadActivation(); }
      async function save(id,status){ const body=document.getElementById('b_'+id).value;
        await fetch('/api/studio/posts/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({body,status})});
        // An approve/reject writes a decision entry INTO the thread, so the cached
        // copy is now one entry stale. Drop it (and refetch if the reader has the
        // thread open) rather than showing a decision that silently isn't there.
        delete __threads[id];
        await load();
        if(__threadOpen[id]) await loadThread(id); }
      async function variations(id,count){
        const r=await fetch('/api/studio/posts/'+id+'/variations',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({count})});
        if(!r.ok){alert((await r.json()).error||'error');return;} await load(); }
      async function repurpose(){
        var source=(document.getElementById('rpSource').value||'').trim();
        if(!source){alert('Paste an idea or post to repurpose first');return;}
        var platforms=Array.prototype.slice.call(document.querySelectorAll('#rpPlatforms input:checked')).map(function(b){return b.value;});
        if(!platforms.length){alert('Pick at least one platform');return;}
        var btn=document.getElementById('rpBtn'); var label=btn.textContent;
        btn.disabled=true; btn.textContent='Repurposing\u2026 (10-20s)';
        try{
          var r=await fetch('/api/studio/repurpose',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({source,platforms})});
          if(!r.ok){alert((await r.json()).error||'error');return;}
          document.getElementById('rpSource').value=''; await load();
        } finally { btn.disabled=false; btn.textContent=label; } }
      async function repurposePost(id){
        var input=window.prompt('Repurpose this post to which platforms? (comma-separated)','instagram,linkedin,x');
        if(!input) return;
        var platforms=input.split(',').map(function(s){return s.trim().toLowerCase();}).filter(Boolean);
        if(!platforms.length) return;
        var r=await fetch('/api/studio/repurpose',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({postId:id,platforms})});
        if(!r.ok){alert((await r.json()).error||'error');return;} await load(); }
      async function makeImage(id){
        const r=await fetch('/api/studio/posts/'+id+'/image',{method:'POST',headers:{'content-type':'application/json'}});
        if(!r.ok){alert((await r.json()).error||'error');return;} await load(); }
      async function publishNow(id){
        const r=await fetch('/api/studio/posts/'+id+'/publish',{method:'POST',headers:{'content-type':'application/json'}});
        if(!r.ok){alert((await r.json()).error||'error');return;} await load(); }
      async function toScroll(id){
        const r=await fetch('/api/studio/posts/'+id+'/to-scroll',{method:'POST',headers:{'content-type':'application/json'}});
        const j=await r.json().catch(function(){return {};});
        if(r.ok){ alert('Sent to Scroll (pending review)'); await load(); return; }
        alert(j.error||'Could not send to Scroll'); }
      async function syncScroll(id){
        const r=await fetch('/api/studio/posts/'+id+'/sync-scroll',{method:'POST',headers:{'content-type':'application/json'}});
        const j=await r.json().catch(function(){return {};});
        if(r.ok){ var rev=((Number(j.synced&&j.synced.revenue_cents)||0)/100).toFixed(2);
          alert('Synced: $'+rev+' revenue from Scroll \u2014 see the ROI board'); await load(); return; }
        alert(j.error||'Could not sync Scroll sales'); }
      async function scheduleAt(id){
        const val=document.getElementById('sch_'+id).value;
        if(!val){alert('pick a date & time');return;}
        const when=new Date(val).getTime();
        const r=await fetch('/api/studio/posts/'+id+'/schedule',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({when})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        await load(); }
      async function loadRecurring(){
        try{
          const r=await fetch('/api/recurring');
          if(!r.ok){ document.getElementById('recurringList').innerHTML='<p class="pm-note">Could not load your schedules \u2014 refresh to try again.</p>'; return; }
          const {jobs}=await r.json();
          document.getElementById('recurringList').innerHTML=(jobs||[]).map(function(j){
            var when=j.next_run_at?new Date(j.next_run_at).toLocaleString():'\u2014';
            var paused=!j.active;
            return '<div class="pm-item" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'
              +'<span style="flex:1;min-width:200px">'
              +'<strong>'+esc(j.platform)+'</strong> \xB7 '+esc(j.goal)
              +' \xB7 <span class="muted">'+esc(String(j.count))+' every '+esc(j.cadence)+'</span>'
              +'<br><span class="pm-meta">'+(paused?'Paused':'Next run: '+esc(when))+'</span>'
              +'</span>'
              +'<button type="button" class="btn btn-sm" data-rec-act="'+(paused?'resume':'pause')+'" data-rec-id="'+esc(j.id)+'">'+(paused?'Resume':'Pause')+'</button>'
              +'<button type="button" class="btn btn-sm btn-danger" data-rec-act="del" data-rec-id="'+esc(j.id)+'">Delete</button>'
              +'</div>';
          }).join('') || '<div class="pm-empty"><strong>No recurring content yet</strong>Schedule one above and it will draft on its own.</div>';
        }catch(e){}
      }
      document.getElementById('recurringList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-rec-act]'):null;
        if(!b) return;
        if(b.dataset.recAct==='del') deleteRecurring(b.dataset.recId);
        else toggleRecurring(b.dataset.recId,b.dataset.recAct==='resume');
      });
      async function addRecurring(){
        var platform=document.getElementById('recPlatform').value;
        var goal=(document.getElementById('recGoal').value||'').trim();
        var count=Number(document.getElementById('recCount').value)||3;
        var cadence=document.getElementById('recCadence').value;
        if(!goal){alert('Add a goal first');return;}
        var r=await fetch('/api/recurring',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({platform,goal,count,cadence})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        document.getElementById('recGoal').value='';
        await loadRecurring();
      }
      async function toggleRecurring(id,active){
        var r=await fetch('/api/recurring/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({active:active})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        await loadRecurring();
      }
      async function deleteRecurring(id){
        if(!confirm('Delete this recurring schedule?')) return;
        var r=await fetch('/api/recurring/'+id,{method:'DELETE'});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        await loadRecurring();
      }
      // Deep link from the Content Strategy calendar: /app?goal=...&platform=...
      // Prefill (never auto-submit) so the user reviews then clicks Generate.
      function prefillGen(){
        try{
          var q=new URLSearchParams(location.search);
          var goal=q.get('goal'); var platform=q.get('platform');
          if(goal){ var gi=document.querySelector('#genCard [name=goal]'); if(gi) gi.value=goal; }
          if(platform){
            var ps=document.querySelector('#genCard [name=platform]');
            if(ps){ var opts=Array.prototype.slice.call(ps.options);
              if(opts.some(function(o){return o.value===platform;})) ps.value=platform; }
          }
          if(goal||platform){ var gc=document.getElementById('genCard'); if(gc) gc.scrollIntoView({behavior:'smooth'}); }
        }catch(e){}
      }
      // The toolbar's pending/unread badges are painted by the shared design module
      // (loadQueueCount / loadNotifCount), so they work on every page that renders the
      // toolbar rather than only here.
      loadBrands(); loadFacts(); prefillBrand(); loadApproval(); loadRole(); loadMemberEmails(); load(); loadActivation(); prefillGen(); loadRecurring();
    ` } })
] }), "AppShell");
var Dashboard = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "ROI Dashboard \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/dashboard" }), children: [
  /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
      /* The bottom line is the screen: one figure \u2014 ROI \u2014 dominates, on a solid raised
         feature surface (no gradient), with a proportional bar that proves money-in beat
         money-out and a considered grid of supporting figures deferring to it. This is
         the screen that has to make a buyer believe the number. */
      .db-hero .db-lead{padding-right:clamp(0px,2vw,24px)}
      .db-hero .db-support{border-left:1px solid var(--hairline)}
      @media (max-width:720px){.db-hero .db-support{border-left:0;border-top:1px solid var(--hairline);padding-top:20px}}
      .db-support .pm-stats{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}
      .rrow{padding:14px 0;border-top:1px solid var(--hairline-2)}
      .rrow:first-child{border-top:0}
      .rrow .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px;align-items:end;margin-top:8px}
      .rrow input{margin:2px 0}
    ` } }),
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Measurement",
      title: "What the marketing made",
      lede: "Money in, money out, per post and per channel. Everything here is a number you recorded or a number a channel reported \u2014 nothing is modelled."
    }
  ),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
    /* @__PURE__ */ jsxDEV("div", { id: "roiNudge", class: "pm-panel", style: "display:none", children: /* @__PURE__ */ jsxDEV("p", { style: "margin:0", children: "No results recorded yet \u2014 publish a post, then record how it did. That's how the system proves ROI." }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "pm-feature accent-top db-hero", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-feature-grid", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "db-lead", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-figure", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "lbl", children: "Return on spend" }),
          /* @__PURE__ */ jsxDEV("span", { class: "val", id: "k_roi", children: "\u2014" }),
          /* @__PURE__ */ jsxDEV("span", { class: "sub", id: "roiSub", children: "What every dollar of marketing spend brought back." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-bar", style: "margin-top:20px", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsxDEV("i", { class: "base", id: "barSpend", style: "width:0" }),
          /* @__PURE__ */ jsxDEV("i", { class: "gain", id: "barGain", style: "width:0" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-bar-key", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k-spend", children: [
            /* @__PURE__ */ jsxDEV("span", { class: "dot base" }),
            "Spend ",
            /* @__PURE__ */ jsxDEV("b", { id: "k_spend", children: "\u2014" })
          ] }),
          /* @__PURE__ */ jsxDEV("span", { class: "k-gain", children: [
            /* @__PURE__ */ jsxDEV("span", { class: "dot gain" }),
            "Revenue ",
            /* @__PURE__ */ jsxDEV("b", { id: "k_revenue", children: "\u2014" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "db-support", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-stats", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Profit" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "k_profit", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "ROAS" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "k_roas", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Interactions" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "k_interactions", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Engagement" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "k_engagement", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Published" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "k_published", children: "\u2014" })
        ] })
      ] }) })
    ] }) }),
    /* @__PURE__ */ jsxDEV(Panel, { title: "Revenue vs spend over time", sub: "Every day in the last 30, money in against money out. The gold line is revenue; the dotted line is spend. Widening gold is widening profit \u2014 and it is drawn only from what you recorded.", children: /* @__PURE__ */ jsxDEV("div", { id: "trendBox", class: "pm-spark", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) }) }),
    /* @__PURE__ */ jsxDEV(Panel, { title: "Per-post performance", sub: "Which posts actually made money. Sorted by revenue \u2014 the best is marked, and anything that lost money is called out.", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-scroll", children: /* @__PURE__ */ jsxDEV("table", { class: "pm-tbl", children: [
      /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("th", { children: "Post" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Platform" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "Spend" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "Revenue" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "ROI %" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "ROAS" }),
        /* @__PURE__ */ jsxDEV("th", {})
      ] }) }),
      /* @__PURE__ */ jsxDEV("tbody", { id: "byPostBody", children: /* @__PURE__ */ jsxDEV(SkeletonRows, { cols: 7, rows: 3 }) })
    ] }) }) }),
    /* @__PURE__ */ jsxDEV(Panel, { title: "By platform", sub: "Which channels return the most, in money.", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-scroll", children: /* @__PURE__ */ jsxDEV("table", { class: "pm-tbl", children: [
      /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("th", { children: "Platform" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "Spend" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "Revenue" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "ROI %" }),
        /* @__PURE__ */ jsxDEV("th", { class: "num", children: "ROAS" })
      ] }) }),
      /* @__PURE__ */ jsxDEV("tbody", { id: "byPlatformBody", children: /* @__PURE__ */ jsxDEV(SkeletonRows, { cols: 5, rows: 3 }) })
    ] }) }) }),
    /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: [
        /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: [
          /* @__PURE__ */ jsxDEV("h2", { id: "audienceTitle", children: "Audience" }),
          /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "Enter your follower counts to track growth. When you connect a platform, this fills in automatically." })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", style: "min-width:150px", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Total followers" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "audTotal", children: "\u2014" })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { id: "audienceList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) }),
      /* @__PURE__ */ jsxDEV("hr", { class: "pm-rule" }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:8px", children: [
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Platform" }),
          /* @__PURE__ */ jsxDEV("select", { id: "audPlatform", style: "width:auto;margin:0", children: [
            /* @__PURE__ */ jsxDEV("option", { value: "instagram", children: "instagram" }),
            /* @__PURE__ */ jsxDEV("option", { value: "linkedin", children: "linkedin" }),
            /* @__PURE__ */ jsxDEV("option", { value: "tiktok", children: "tiktok" }),
            /* @__PURE__ */ jsxDEV("option", { value: "facebook", children: "facebook" }),
            /* @__PURE__ */ jsxDEV("option", { value: "x", children: "x" }),
            /* @__PURE__ */ jsxDEV("option", { value: "threads", children: "threads" }),
            /* @__PURE__ */ jsxDEV("option", { value: "telegram", children: "telegram" })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Followers" }),
          /* @__PURE__ */ jsxDEV("input", { type: "number", min: "0", id: "audFollowers", style: "margin:0" })
        ] }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn", onclick: "recordFollowers()", children: "Save" })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV(Panel, { title: "Record results per post", sub: "Enter the numbers each post brought in. (Auto-pulled from platform insights later.)", children: /* @__PURE__ */ jsxDEV("div", { id: "postList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) }) })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      const money = c => '$'+(c/100).toFixed(2);
      const numOr0 = v => { const n=Number(v); return Number.isFinite(n)?n:0; };
      async function loadSummary(){
        const r=await fetch('/api/metrics/summary'); if(!r.ok) return; const s=await r.json();
        document.getElementById('k_revenue').textContent=money(s.revenue_cents);
        document.getElementById('k_spend').textContent=money(s.spend_cents);
        document.getElementById('k_profit').textContent=money(s.profit_cents);
        document.getElementById('k_roi').textContent=s.roi_pct==null?'\u2014':s.roi_pct.toFixed(2)+'%';
        document.getElementById('k_roas').textContent=s.roas==null?'\u2014':s.roas.toFixed(2)+'x';
        document.getElementById('k_interactions').textContent=((s.likes||0)+(s.comments||0)+(s.shares||0)).toLocaleString();
        document.getElementById('k_engagement').textContent=s.engagement_rate_pct==null?'\u2014':s.engagement_rate_pct.toFixed(2)+'%';
        // The proof, in form: how much of the revenue bar is spend (quiet ink) vs the
        // gain above it (the one accent). denom is the longer of the two, so an
        // over-spend shows the bar filled with spend and no gain \u2014 honest, not flattering.
        var rev=numOr0(s.revenue_cents), spd=numOr0(s.spend_cents);
        var denom=Math.max(rev,spd,1);
        var spendW=Math.max(0,Math.min(100,spd/denom*100));
        var gainW=rev>spd?Math.max(0,Math.min(100,(rev-spd)/denom*100)):0;
        document.getElementById('barSpend').style.width=spendW+'%';
        document.getElementById('barGain').style.width=gainW+'%';
        var sub=document.getElementById('roiSub');
        if(sub) sub.textContent=spd>0
          ? 'Measured on '+money(s.spend_cents)+' of tracked spend.'
          : 'What every dollar of marketing spend brought back.';
      }
      async function loadPosts(){
        // A placeholder that never resolves is its own kind of lie: replace it.
        const r=await fetch('/api/studio/posts');
        if(!r.ok){ document.getElementById('postList').innerHTML='<p class="pm-note">Could not load your posts \u2014 refresh to try again.</p>'; return; }
        const {posts}=await r.json();
        const published=posts.filter(p=>p.status==='published').length;
        document.getElementById('k_published').textContent=String(published);
        // Ids travel in data-*, read by the one delegated listener below \u2014 never
        // spliced into an inline onclick, where a value is decoded twice.
        document.getElementById('postList').innerHTML=posts.map(p=>
          '<div class="rrow">'
          +'<div class="pm-row" style="gap:8px"><span class="pill">'+esc(p.platform)+'</span>'
            +'<span class="pill">'+esc(p.status)+'</span></div>'
          +'<div style="margin-top:6px">'+esc((p.body||'').slice(0,120))+'</div>'
          +'<div class="grid">'
          +'<div><label>Impressions</label><input type="number" min="0" id="imp_'+esc(p.id)+'"></div>'
          +'<div><label>Clicks</label><input type="number" min="0" id="clk_'+esc(p.id)+'"></div>'
          +'<div><label>Spend $</label><input type="number" min="0" step="0.01" id="spd_'+esc(p.id)+'"></div>'
          +'<div><label>Revenue $</label><input type="number" min="0" step="0.01" id="rev_'+esc(p.id)+'"></div>'
          +'<div><label>Likes</label><input type="number" min="0" id="lik_'+esc(p.id)+'"></div>'
          +'<div><label>Comments</label><input type="number" min="0" id="cmt_'+esc(p.id)+'"></div>'
          +'<div><label>Shares</label><input type="number" min="0" id="shr_'+esc(p.id)+'"></div>'
          +'<div><button type="button" class="btn" data-record-id="'+esc(p.id)+'">Record</button></div>'
          +'</div></div>').join('')
          || '<div class="pm-empty"><strong>Nothing to measure yet</strong>Generate and publish something in the Studio, then record how it did.</div>';
      }
      document.getElementById('postList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-record-id]'):null;
        if(b) record(b.dataset.recordId);
      });
      async function record(id){
        const body={
          impressions:numOr0(document.getElementById('imp_'+id).value),
          clicks:numOr0(document.getElementById('clk_'+id).value),
          spend_cents:Math.round(numOr0(document.getElementById('spd_'+id).value)*100),
          revenue_cents:Math.round(numOr0(document.getElementById('rev_'+id).value)*100),
          likes:numOr0(document.getElementById('lik_'+id).value),
          comments:numOr0(document.getElementById('cmt_'+id).value),
          shares:numOr0(document.getElementById('shr_'+id).value),
        };
        const r=await fetch('/api/metrics/'+id,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        ['imp_','clk_','spd_','rev_','lik_','cmt_','shr_'].forEach(k=>document.getElementById(k+id).value='');
        await loadSummary();
      }
      // esc(): the shared FULL escaper. This page used to carry a '<'-only copy;
      // nothing here feeds it into an inline handler, so the upgrade is safe.
      var pct = v => v==null?'\u2014':v.toFixed(2)+'%';
      var roasFmt = v => v==null?'\u2014':v.toFixed(2)+'x';
      async function loadByPost(){
        const body=document.getElementById('byPostBody');
        const r=await fetch('/api/metrics/by-post');
        if(!r.ok){ body.innerHTML='<tr><td colspan="7" class="muted">Could not load per-post results.</td></tr>'; return; }
        const {posts}=await r.json();
        var nudge=document.getElementById('roiNudge'); if(nudge) nudge.style.display=posts.length?'none':'block';
        if(!posts.length){ body.innerHTML='<tr><td colspan="7" class="muted">No results recorded yet \u2014 publish a post, then record how it did. That\\'s how the system proves ROI.</td></tr>'; return; }
        body.innerHTML=posts.map((p,i)=>{
          const loss=p.revenue_cents<p.spend_cents;
          const cls=(i===0?'best':'')+(loss?' loss':'');
          return '<tr class="'+cls.trim()+'">'
            +'<td>'+esc(p.snippet)+(i===0?' <span class="pill pill-accent">best</span>':'')
              +(loss?' <span class="pill pill-bad">lost money</span>':'')+'</td>'
            +'<td><span class="pill">'+esc(p.platform)+'</span></td>'
            +'<td class="num">'+money(p.spend_cents)+'</td>'
            +'<td class="num">'+money(p.revenue_cents)+'</td>'
            +'<td class="num">'+pct(p.roi_pct)+'</td>'
            +'<td class="num">'+roasFmt(p.roas)+'</td>'
            +'<td><button type="button" class="btn btn-sm" data-more-id="'+esc(p.post_id)+'">Make more like this</button></td>'
          +'</tr>';
        }).join('');
      }
      document.getElementById('byPostBody').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-more-id]'):null;
        if(b) makeMore(b.dataset.moreId);
      });
      async function makeMore(id){
        const r=await fetch('/api/studio/posts/'+id+'/variations',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({count:3})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        if(confirm('3 new drafts created from your winner. Open Studio to review them?')) location.href='/app';
      }
      async function loadByPlatform(){
        const body=document.getElementById('byPlatformBody');
        const r=await fetch('/api/metrics/by-platform');
        if(!r.ok){ body.innerHTML='<tr><td colspan="5" class="muted">Could not load per-platform results.</td></tr>'; return; }
        const {platforms}=await r.json();
        if(!platforms.length){ body.innerHTML='<tr><td colspan="5" class="muted">No results recorded yet.</td></tr>'; return; }
        body.innerHTML=platforms.map(p=>
          '<tr><td><span class="pill">'+esc(p.key)+'</span></td>'
          +'<td class="num">'+money(p.spend_cents)+'</td>'
          +'<td class="num">'+money(p.revenue_cents)+'</td>'
          +'<td class="num">'+pct(p.roi_pct)+'</td>'
          +'<td class="num">'+roasFmt(p.roas)+'</td></tr>'
        ).join('');
      }
      // The trend, hand-drawn from the same series roi.ts buckets. sparkPath/sparkArea
      // and esc() are the shared helpers from src/ui/design.tsx. The SVG is built from
      // COMPUTED NUMBERS (path coordinates, the endpoint rect) \u2014 nothing user-controlled
      // reaches the markup through a path \u2014 and the only text nodes (money + day labels)
      // go through esc(). I plot revenue vs spend, not ROI, on purpose: revenue and spend
      // are always-defined raw money, whereas ROI is undefined on a no-spend day, so this
      // line never has to lie about a gap (the null a no-spend day carries).
      function dayShort(s){ return String(s==null?'':s).slice(5); }
      async function loadTrend(){
        var box=document.getElementById('trendBox');
        var r=await fetch('/api/metrics/trend?days=30');
        if(!r.ok){ box.innerHTML='<p class="pm-note">Could not load the trend \u2014 refresh to try again.</p>'; return; }
        var d=await r.json(); var series=(d&&d.series)||[];
        // A new account has a full window of empty days \u2014 a designed empty state, not a
        // flat line pinned to the axis (which would read as "we made nothing", a claim
        // the account never made).
        var hasData=series.some(function(p){ return numOr0(p.revenue_cents)>0||numOr0(p.spend_cents)>0; });
        if(!hasData){
          box.innerHTML='<div class="pm-empty"><strong>No trend yet</strong>Record results on your published posts and your revenue against spend draws here, day by day.</div>';
          return;
        }
        var n=series.length, last=series[n-1], i;
        var rev=series.map(function(p){ return numOr0(p.revenue_cents)/100; });
        var spd=series.map(function(p){ return numOr0(p.spend_cents)/100; });
        var max=0; for(i=0;i<n;i++){ if(rev[i]>max)max=rev[i]; if(spd[i]>max)max=spd[i]; } if(max<=0)max=1;
        var W=720, H=160, padTop=14, plotH=H-padTop-28;
        var opts={min:0,max:max};
        var revLine=sparkPath(rev,W,plotH,opts), revArea=sparkArea(rev,W,plotH,opts), spendLine=sparkPath(spd,W,plotH,opts);
        var grid=''; [0,0.5,1].forEach(function(f){ var y=(plotH*f).toFixed(2);
          grid+='<line class="'+(f===1?'axis':'grid')+'" x1="0" y1="'+y+'" x2="'+W+'" y2="'+y+'"/>'; });
        // the ONE emphasised point \u2014 the latest revenue \u2014 a small gold rounded-rect
        // (a squircle; the house rule bans circles), sitting at the right edge.
        var ex=W, ey=padTop+plotH-(rev[n-1]/max)*plotH;
        var g='<g transform="translate(0,'+padTop+')">'+grid
          +'<path class="rev-area" d="'+revArea+'"></path>'
          +'<path class="spend-line" d="'+spendLine+'"></path>'
          +'<path class="rev-line" d="'+revLine+'"></path></g>';
        var svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Revenue against spend over the last '+n+' days">'
          +g
          +'<rect class="tip" x="'+(ex-3.5).toFixed(2)+'" y="'+(ey-3.5).toFixed(2)+'" width="7" height="7" rx="2.5"></rect>'
          +'<text class="tick" x="2" y="'+(padTop-4)+'">'+esc(money(max*100))+'</text>'
          +'<text class="tick" x="0" y="'+(H-8)+'">'+esc(dayShort(series[0].day))+'</text>'
          +'<text class="tick" x="'+W+'" y="'+(H-8)+'" text-anchor="end">'+esc(dayShort(last.day))+'</text>'
          +'</svg>';
        var key='<div class="pm-spark-key">'
          +'<span class="k-rev"><span class="dot rev"></span>Revenue <b>'+money(numOr0(last.revenue_cents))+'</b></span>'
          +'<span class="k-spend"><span class="dot spend"></span>Spend <b>'+money(numOr0(last.spend_cents))+'</b></span>'
          +'<span class="pm-spacer"></span>'
          +'<span>'+esc(series[0].day)+' \u2192 '+esc(last.day)+'</span></div>';
        box.innerHTML=svg+key;
      }
      const _record=record;
      record=async function(id){ await _record(id); await loadByPost(); await loadByPlatform(); await loadTrend(); };
      var fmtN = n => Number(n||0).toLocaleString('en-US');
      async function loadAudienceBrand(){
        try{ const r=await fetch('/api/brand'); if(!r.ok) return; const {brand}=await r.json();
          if(brand&&brand.name) document.getElementById('audienceTitle').textContent='Audience \u2014 '+brand.name; }catch(e){}
      }
      async function loadAudience(){
        const list=document.getElementById('audienceList');
        const r=await fetch('/api/metrics/audience');
        if(!r.ok){ list.innerHTML='<p class="pm-note">Could not load audience numbers \u2014 refresh to try again.</p>'; return; }
        const {platforms,total}=await r.json();
        document.getElementById('audTotal').textContent=fmtN(total);
        if(!platforms||!platforms.length){
          list.innerHTML='<div class="pm-empty"><strong>No audience data yet</strong>Record your follower counts to start tracking growth.</div>';
          return;
        }
        // Direction is carried by the ARROW as well as the colour, so the trend still
        // reads in greyscale.
        list.innerHTML=platforms.map(function(p){
          var chg;
          if(p.change==null){ chg='<span class="muted">\u2014</span>'; }
          else if(p.change>0){ chg='<span style="color:var(--ok)">\u25B2 +'+fmtN(p.change)+' since last</span>'; }
          else if(p.change<0){ chg='<span style="color:var(--bad)">\u25BC '+fmtN(p.change)+' since last</span>'; }
          else { chg='<span class="muted">no change since last</span>'; }
          return '<div class="pm-item" style="display:flex;gap:12px;align-items:baseline;flex-wrap:wrap">'
            +'<span class="pill" style="min-width:86px">'+esc(p.platform)+'</span>'
            +'<strong style="min-width:78px;font-variant-numeric:tabular-nums">'+fmtN(p.followers)+'</strong>'
            +'<small>'+chg+'</small></div>';
        }).join('');
      }
      async function recordFollowers(){
        var platform=document.getElementById('audPlatform').value;
        var followers=numOr0(document.getElementById('audFollowers').value);
        var r=await fetch('/api/metrics/audience',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({platform,followers})});
        if(!r.ok){alert((await r.json()).error||'error');return;}
        document.getElementById('audFollowers').value='';
        await loadAudience();
      }
      loadSummary(); loadPosts(); loadByPost(); loadByPlatform(); loadTrend(); loadAudienceBrand(); loadAudience();
    ` } })
] }), "Dashboard");
var Calendar = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Content Calendar \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/calendar" }), children: [
  /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
      .legend-dot{display:inline-block;width:10px;height:10px;border-radius:4px}
      .cal-legend{display:flex;gap:16px;align-items:center;font-size:12.5px;color:var(--ink-3);flex-wrap:wrap}
      .cal-legend span span{margin-right:6px}
      .cal-dow{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;margin-bottom:8px}
      .cal-dow div{font-size:10.5px;font-weight:640;color:var(--ink-3);text-transform:uppercase;
        letter-spacing:.075em;text-align:center}
      .cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:8px}
      .cal-cell{background:var(--glass-2);border-radius:var(--r-inner);padding:8px;min-height:98px;
        display:flex;flex-direction:column;gap:5px;box-shadow:inset 0 0 0 1px var(--hairline-2)}
      .cal-cell.blank{background:transparent;box-shadow:none}
      .cal-cell.today{box-shadow:inset 0 0 0 2px var(--accent)}
      .cal-daynum{font-size:11px;font-weight:640;color:var(--ink-3);font-variant-numeric:tabular-nums}
      .cal-chip{border-radius:var(--r-chip);padding:4px 7px;font-size:11px;line-height:1.25;color:#fff;
        overflow:hidden;box-shadow:inset 0 1px 0 rgba(255,255,255,.22)}
      .cal-chip .cp{font-weight:660;text-transform:capitalize}
      .cal-chip.scheduled{background:#E0A03C}
      .cal-chip.published{background:#2E9E5B}
      .cal-chip.failed{background:#C05A2A}
      .cal-chip.retrying{outline:2px dashed #C05A2A;outline-offset:-2px}
      .cal-chip-link{text-decoration:none;display:block}
      .cal-month{margin:0;min-width:186px;text-align:center;font-variant-numeric:tabular-nums}
    ` } }),
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Calendar",
      title: "What goes out, and when",
      lede: "Every scheduled and published post on one month grid. A post the publisher gave up on is marked, and links straight to the fix."
    }
  ),
  /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", style: "align-items:center", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "gap:8px", children: [
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", id: "prevMonth", "aria-label": "Previous month", children: "\u2039" }),
        /* @__PURE__ */ jsxDEV("h2", { id: "monthLabel", class: "cal-month", children: "\u2014" }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", id: "nextMonth", "aria-label": "Next month", children: "\u203A" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "cal-legend", children: [
        /* @__PURE__ */ jsxDEV("span", { children: [
          /* @__PURE__ */ jsxDEV("span", { class: "legend-dot", style: "background:#E0A03C" }),
          "scheduled"
        ] }),
        /* @__PURE__ */ jsxDEV("span", { children: [
          /* @__PURE__ */ jsxDEV("span", { class: "legend-dot", style: "background:#2E9E5B" }),
          "published"
        ] }),
        /* @__PURE__ */ jsxDEV("span", { children: [
          /* @__PURE__ */ jsxDEV("span", { class: "legend-dot", style: "background:#C05A2A" }),
          "failed"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "cal-dow", children: [
      /* @__PURE__ */ jsxDEV("div", { children: "Sun" }),
      /* @__PURE__ */ jsxDEV("div", { children: "Mon" }),
      /* @__PURE__ */ jsxDEV("div", { children: "Tue" }),
      /* @__PURE__ */ jsxDEV("div", { children: "Wed" }),
      /* @__PURE__ */ jsxDEV("div", { children: "Thu" }),
      /* @__PURE__ */ jsxDEV("div", { children: "Fri" }),
      /* @__PURE__ */ jsxDEV("div", { children: "Sat" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "calGrid", class: "cal-grid" }),
    /* @__PURE__ */ jsxDEV("p", { id: "calEmpty", class: "pm-note", style: "display:none", children: [
      "Nothing scheduled this month. ",
      /* @__PURE__ */ jsxDEV("a", { href: "/app", children: "Go to Studio" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc() is the shared FULL escaper (& < > " ') from the design module, injected
      // once in <head>. It has to be the full one here: \`it.snippet\` goes into a
      // title="" ATTRIBUTE below, and in an attribute it is a bare QUOTE, not a tag,
      // that breaks out. A body of \`" onmouseover="alert(1)\` rendered as
      // <div ... title="" onmouseover="alert(1)"> \u2014 a real handler on a real element.
      // Post bodies are user-written AND model-generated, so quotes are the norm.
      //
      // Escaping ' is safe here because nothing on this page splices esc() output into
      // an inline onclick/JS string (the two handlers are assigned in JS, not written
      // into markup), which is the condition every page now satisfies.
      // One chip. Extracted from render()'s map so its behaviour can be asserted directly.
      //
      // A post the publisher GAVE UP on keeps its scheduled_at, so the endpoint still
      // returns it and it still lands on this grid \u2014 and it used to paint as a healthy
      // amber "scheduled" chip. That is the same invisibility that let the original
      // publish outage run, just on a different surface, so \`failed\` gets its own colour,
      // its own marker, and a way to the fix.
      //
      // The chip is 11px: it says WHICH state, not WHY. The error text, the attempt
      // budget and the Retry button all live on the studio row, which is why a failed
      // chip is a link to it rather than an attempt to explain itself here.
      function chipHtml(it){
        var st = it.status==='published' ? 'published'
               : (it.status==='failed' ? 'failed' : 'scheduled');
        var n = Number(it.publish_attempts)||0;
        // Still \`scheduled\`, but it has already failed at least once \u2014 mid-backoff.
        // Without a marker it is indistinguishable from a post publishing normally,
        // which is exactly the confusion that made the original bug invisible. A failed
        // post never gets this: it has stopped trying.
        var retrying = st==='scheduled' && n>0;
        var mark = st==='failed' ? '\u26A0 ' : (retrying ? '\u21BB ' : '');
        var title = st==='failed'
          ? 'Publishing failed \u2014 open in Studio to see why and retry: '+it.snippet
          : (retrying
              ? 'Retrying \u2014 '+n+(n===1?' attempt has':' attempts have')+' failed so far: '+it.snippet
              : it.snippet);
        var chip = '<div class="cal-chip '+st+(retrying?' retrying':'')+'" title="'+esc(title)+'">'
          +'<span class="cp">'+mark+esc(it.platform)+'</span> '+esc(it.snippet)+'</div>';
        return st==='failed'
          ? '<a class="cal-chip-link" href="/app#post-'+esc(it.id)+'">'+chip+'</a>'
          : chip;
      }
      var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
      var view=new Date(); view.setDate(1);
      var itemsByDay={};
      function render(){
        var y=view.getFullYear(), m=view.getMonth();
        document.getElementById('monthLabel').textContent=MONTHS[m]+' '+y;
        var firstDow=new Date(y,m,1).getDay();
        var daysIn=new Date(y,m+1,0).getDate();
        var today=new Date();
        var grid=document.getElementById('calGrid');
        var html='';
        for(var b=0;b<firstDow;b++) html+='<div class="cal-cell blank"></div>';
        var monthCount=0;
        for(var d=1;d<=daysIn;d++){
          var key=new Date(y,m,d).toDateString();
          var dayItems=itemsByDay[key]||[];
          monthCount+=dayItems.length;
          var isToday=(today.getFullYear()===y&&today.getMonth()===m&&today.getDate()===d);
          html+='<div class="cal-cell'+(isToday?' today':'')+'">'
            +'<span class="cal-daynum">'+d+'</span>'
            +dayItems.map(chipHtml).join('')
            +'</div>';
        }
        grid.innerHTML=html;
        document.getElementById('calEmpty').style.display=monthCount?'none':'block';
      }
      async function loadItems(){
        try{
          var r=await fetch('/api/studio/calendar');
          if(!r.ok) return;
          var data=await r.json();
          itemsByDay={};
          (data.items||[]).forEach(function(it){
            if(it.when==null) return;
            var key=new Date(it.when).toDateString();
            (itemsByDay[key]=itemsByDay[key]||[]).push(it);
          });
        }catch(e){}
        render();
      }
      document.getElementById('prevMonth').onclick=function(){ view.setMonth(view.getMonth()-1); render(); };
      document.getElementById('nextMonth').onclick=function(){ view.setMonth(view.getMonth()+1); render(); };
      render(); loadItems();
    ` } })
] }), "Calendar");
var Team = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Team \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/team" }), children: [
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Team",
      title: "Who can do what",
      lede: "Everyone with access to this account, and the role that decides what the API will let them do."
    }
  ),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
    /* @__PURE__ */ jsxDEV(Panel, { title: "Members", sub: "viewer = read only \xB7 editor = create & edit \xB7 approver = approve & publish \xB7 admin = manage team", children: /* @__PURE__ */ jsxDEV("div", { id: "members", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) }) }),
    /* @__PURE__ */ jsxDEV(Panel, { title: "Invite a teammate", sub: "Create an invite link and send it to your teammate.", children: [
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return invite(this)", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:10px", children: [
        /* @__PURE__ */ jsxDEV("div", { style: "flex:2;min-width:200px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Email" }),
          /* @__PURE__ */ jsxDEV("input", { type: "email", name: "email", required: true, style: "margin:2px 0" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { style: "min-width:140px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Role" }),
          /* @__PURE__ */ jsxDEV("select", { name: "role", style: "margin:2px 0", children: [
            /* @__PURE__ */ jsxDEV("option", { value: "viewer", children: "viewer" }),
            /* @__PURE__ */ jsxDEV("option", { value: "editor", children: "editor" }),
            /* @__PURE__ */ jsxDEV("option", { value: "approver", children: "approver" }),
            /* @__PURE__ */ jsxDEV("option", { value: "admin", children: "admin" })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-solid", id: "inviteBtn", children: "Create invite" })
      ] }) }),
      /* @__PURE__ */ jsxDEV("div", { id: "inviteResult", style: "display:none", children: [
        /* @__PURE__ */ jsxDEV("hr", { class: "pm-rule" }),
        /* @__PURE__ */ jsxDEV("label", { children: "Invite link" }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "gap:8px", children: [
          /* @__PURE__ */ jsxDEV("input", { id: "inviteLink", readonly: true, class: "mono", style: "flex:1;min-width:200px;margin:0" }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn", onclick: "copyInvite()", children: "Copy" })
        ] }),
        /* @__PURE__ */ jsxDEV("p", { class: "pm-note", children: "Send this link to your teammate \u2014 it works once, expires in 7 days." })
      ] })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc(): the shared FULL escaper. No value is spliced into an inline handler
      // any more (see the delegated listener below), so the upgrade is safe.
      var ROLES=['viewer','editor','approver','admin'];
      async function loadMembers(){
        const r=await fetch('/api/team');
        if(!r.ok){ document.getElementById('members').innerHTML='<p class="pm-note">Could not load the team \u2014 refresh to try again.</p>'; return; }
        const {members}=await r.json();
        document.getElementById('members').innerHTML=(members||[]).map(function(m){
          var isOwner=m.role==='owner';
          var roleCell=isOwner
            ? '<span class="pill pill-accent">owner</span>'
            : '<select class="mRole" data-member-id="'+esc(m.id)+'" style="width:auto;margin:0">'
              + ROLES.map(function(rl){return '<option value="'+rl+'"'+(m.role===rl?' selected':'')+'>'+rl+'</option>';}).join('')
              + '</select>';
          var removeBtn=isOwner?'':'<button type="button" class="btn btn-sm btn-danger mRemove" data-member-id="'+esc(m.id)+'">Remove</button>';
          return '<div class="pm-item" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
            +'<span style="flex:1;min-width:180px;font-weight:560">'+esc(m.email)+'</span>'
            +roleCell+removeBtn+'</div>';
        }).join('') || '<div class="pm-empty"><strong>No members yet</strong>Invite someone below.</div>';
      }
      // data-* + delegation rather than ids inside inline handlers \u2014 one decoding
      // context, and the same pattern every other page here uses.
      var __memberBox=document.getElementById('members');
      __memberBox.addEventListener('change',function(ev){
        var s=ev.target&&ev.target.closest?ev.target.closest('.mRole'):null;
        if(s) changeRole(s.dataset.memberId,s.value);
      });
      __memberBox.addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('.mRemove'):null;
        if(b) removeMember(b.dataset.memberId);
      });
      async function changeRole(id,role){
        const r=await fetch('/api/team/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({role})});
        if(!r.ok){alert((await r.json()).error||'error');}
        await loadMembers();
      }
      async function removeMember(id){
        if(!confirm('Remove this member?')) return;
        const r=await fetch('/api/team/'+id,{method:'DELETE'});
        if(!r.ok){alert((await r.json()).error||'error');}
        await loadMembers();
      }
      async function invite(f){ event.preventDefault();
        const btn=document.getElementById('inviteBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Creating\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/team/invite',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(!r.ok){alert(j.error||'error');return false;}
          const full=location.origin+j.inviteUrl;
          document.getElementById('inviteLink').value=full;
          document.getElementById('inviteResult').style.display='block';
          f.reset();
          await loadMembers();
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      function copyInvite(){
        const el=document.getElementById('inviteLink'); el.select();
        if(navigator.clipboard){ navigator.clipboard.writeText(el.value); } else { document.execCommand('copy'); }
      }
      loadMembers();
    ` } })
] }), "Team");
var Settings = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Settings \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/settings" }), children: [
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Settings",
      title: "How this account behaves",
      lede: "Sign-in, plan, approval policy, branding and connected channels. Admin-only controls stay hidden until the API says you are one.",
      children: /* @__PURE__ */ jsxDEV(SecNav, { items: [
        { href: "#s-account", label: "Account" },
        { href: "#s-approvals", label: "Approvals" },
        { href: "#s-notifications", label: "Notifications" },
        { href: "#s-channels", label: "Channels" },
        { href: "#s-brands", label: "Brands" },
        { href: "#s-billing", label: "Plan & billing" },
        { href: "#s-clients", label: "Client-facing" },
        { href: "#s-danger", label: "Danger zone", danger: true }
      ] })
    }
  ),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-account", title: "Account & sign-in", sub: "Who you are on this account, and the password you get in with.", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Account" }),
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "Your account and sign-in." }),
      /* @__PURE__ */ jsxDEV("div", { id: "acctInfo", class: "pm-stats", style: "margin-top:14px", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Account" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "a_name", style: "font-size:17px", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Email" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "a_email", style: "font-size:17px", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Your role" }),
          /* @__PURE__ */ jsxDEV("strong", { class: "v", id: "a_role", style: "font-size:17px", children: "\u2014" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Change password" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Enter your current password, then a new one (at least 6 characters)." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return changePw(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Current password" }),
        /* @__PURE__ */ jsxDEV("input", { type: "password", name: "oldPassword", required: true }),
        /* @__PURE__ */ jsxDEV("label", { children: "New password" }),
        /* @__PURE__ */ jsxDEV("input", { type: "password", name: "newPassword", required: true, minlength: 6 }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", id: "pwBtn", children: "Update password" })
      ] })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-approvals", title: "Approval policy & autonomy", sub: "What has to be signed off before it goes out, and how much money can move without a second pair of eyes. Admins and owners only.", children: [
    /* @__PURE__ */ jsxDEV("div", { id: "approvalCard", class: "card", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Approval policy" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Who has to sign off before a post can go out." }),
      /* @__PURE__ */ jsxDEV("label", { style: "font-size:13px;color:var(--ink-3)", children: "Approvals required" }),
      /* @__PURE__ */ jsxDEV("select", { id: "s_approvalsRequired", onchange: "saveApprovalPolicy()", style: "width:auto;margin:0 0 12px", children: [
        /* @__PURE__ */ jsxDEV("option", { value: "1", children: "1 \u2014 one approver signs off" }),
        /* @__PURE__ */ jsxDEV("option", { value: "2", children: "2 \u2014 two different people must sign off" })
      ] }),
      /* @__PURE__ */ jsxDEV("label", { style: "display:flex;align-items:center;gap:10px;font-weight:600;margin:0", children: [
        /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "s_allowSelfApprove", onchange: "saveApprovalPolicy()", style: "width:auto;margin:0" }),
        "Let people approve their own posts"
      ] }),
      /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:6px 0 0", children: "Turn this off and whoever submitted a post cannot be the one who approves it. Rejecting your own post is always allowed." }),
      /* @__PURE__ */ jsxDEV("p", { id: "s_policyMsg", style: "font-size:12px;color:var(--accent-ink);margin:8px 0 0" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "budgetCard", class: "card", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Budget approval" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Campaign budgets above this amount need sign-off before they take effect. Until then the campaign keeps its current budget \u2014 the requested amount is never spent against." }),
      /* @__PURE__ */ jsxDEV("label", { style: "font-size:13px;color:var(--ink-3)", children: "Require approval above" }),
      /* @__PURE__ */ jsxDEV("div", { style: "display:flex;gap:8px;align-items:center;flex-wrap:wrap", children: [
        /* @__PURE__ */ jsxDEV("span", { style: "font-size:18px;color:var(--ink-3)", children: "$" }),
        /* @__PURE__ */ jsxDEV(
          "input",
          {
            id: "s_budgetThreshold",
            type: "number",
            min: "0",
            step: "0.01",
            placeholder: "0.00",
            onchange: "saveBudgetThreshold()",
            style: "max-width:180px;margin:0"
          }
        )
      ] }),
      /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:6px 0 0", children: [
        "Leave at ",
        /* @__PURE__ */ jsxDEV("strong", { children: "0" }),
        " to let anyone with edit access set any budget \u2014 this is the default and matches how the product has always behaved. Decreases never need approval."
      ] }),
      /* @__PURE__ */ jsxDEV("p", { id: "s_budgetMsg", style: "font-size:12px;color:var(--accent-ink);margin:8px 0 0" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-notifications", title: "Notifications", sub: "Yours alone. Nobody else on the account can change these for you.", children: /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Notifications" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "These settings are yours alone \u2014 nobody else can change them for you." }),
    /* @__PURE__ */ jsxDEV("label", { style: "display:flex;align-items:center;gap:10px;font-weight:600;margin:0", children: [
      /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "n_approvalDigest", onchange: "saveNotifyPrefs()", style: "width:auto;margin:0" }),
      "Email me a daily summary when posts are waiting for my review"
    ] }),
    /* @__PURE__ */ jsxDEV("p", { id: "n_prefMsg", style: "font-size:12px;color:var(--accent-ink);margin:8px 0 0" })
  ] }) }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-clients", title: "What your clients see", sub: "The read-only link you hand a client, and the brand it wears. Admins and owners only.", children: [
    /* @__PURE__ */ jsxDEV("div", { id: "dashShareCard", class: "card", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Client dashboard" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Share a live, read-only link to your results \u2014 ROI, followers, per-platform, and top posts. Anyone with this link sees your live numbers, read-only. No login needed." }),
      /* @__PURE__ */ jsxDEV("div", { id: "dashNoLink", children: /* @__PURE__ */ jsxDEV("button", { type: "button", id: "dashShareBtn", onclick: "createDashLink(this)", children: "Share a live link" }) }),
      /* @__PURE__ */ jsxDEV("div", { id: "dashHasLink", style: "display:none", children: [
        /* @__PURE__ */ jsxDEV("label", { style: "font-size:13px;color:var(--ink-3)", children: "Live link" }),
        /* @__PURE__ */ jsxDEV("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center", children: [
          /* @__PURE__ */ jsxDEV("input", { id: "dashUrl", readonly: true, onclick: "this.select()", style: "flex:1;min-width:240px;font-family:monospace;font-size:13px" }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", onclick: "copyDashLink()", children: "Copy" }),
          /* @__PURE__ */ jsxDEV("a", { id: "dashOpen", href: "#", target: "_blank", rel: "noopener", children: /* @__PURE__ */ jsxDEV("button", { type: "button", children: "Open" }) }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", onclick: "revokeDashLink()", style: "background:var(--bad)", children: "Revoke" })
        ] }),
        /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:8px 0 0", children: "Revoking disables the link immediately." })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "wlCard", class: "card", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "White-label (your brand)" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Your clients will see this brand on shared dashboards & reports instead of PUSH. Leave the name blank to keep the default PUSH branding." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return saveWhiteLabel(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Brand name" }),
        /* @__PURE__ */ jsxDEV("input", { name: "brand_name", id: "wl_name", maxlength: 60, placeholder: "e.g. Acme Agency" }),
        /* @__PURE__ */ jsxDEV("label", { children: "Accent color" }),
        /* @__PURE__ */ jsxDEV("div", { style: "display:flex;gap:8px;align-items:center;flex-wrap:wrap", children: [
          /* @__PURE__ */ jsxDEV("input", { type: "color", id: "wl_accent_picker", value: "var(--ink)", onchange: "document.getElementById('wl_accent').value=this.value", style: "width:52px;height:38px;padding:2px" }),
          /* @__PURE__ */ jsxDEV("input", { name: "accent", id: "wl_accent", placeholder: "var(--ink)", style: "max-width:140px;font-family:monospace", oninput: "if(/^#[0-9a-fA-F]{6}$/.test(this.value)) document.getElementById('wl_accent_picker').value=this.value" })
        ] }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", id: "wlBtn", style: "margin-top:12px", children: "Save branding" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { style: "border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px", children: [
        /* @__PURE__ */ jsxDEV("h3", { style: "margin:0 0 4px", children: "Logo" }),
        /* @__PURE__ */ jsxDEV("p", { style: "margin:0 0 10px;font-size:13px;color:var(--ink-3)", children: "Shown on your clients' shared pages. Image up to 1MB." }),
        /* @__PURE__ */ jsxDEV("div", { id: "wl_logo_current", style: "display:none;margin-bottom:10px", children: [
          /* @__PURE__ */ jsxDEV("img", { id: "wl_logo_img", alt: "Current logo", style: "max-height:44px;max-width:200px;background:#f4f2ee;border-radius:8px;padding:4px" }),
          " ",
          /* @__PURE__ */ jsxDEV("button", { type: "button", onclick: "removeWlLogo()", style: "background:var(--bad);vertical-align:middle", children: "Remove" })
        ] }),
        /* @__PURE__ */ jsxDEV("form", { onsubmit: "return uploadWlLogo(this)", children: [
          /* @__PURE__ */ jsxDEV("input", { type: "file", name: "logo", accept: "image/*", required: true }),
          /* @__PURE__ */ jsxDEV("button", { type: "submit", id: "wlLogoBtn", children: "Upload logo" })
        ] })
      ] })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-channels", title: "Connected channels", sub: "Where this account can actually publish. Until something is connected, publishing writes a placeholder instead of a post.", children: /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Connected channels" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Connect a channel to publish for real. Once connected, publishing a Telegram post sends it for real. Other platforms are coming (they need each platform's API approval)." }),
    /* @__PURE__ */ jsxDEV("div", { id: "connList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) }),
    /* @__PURE__ */ jsxDEV("div", { style: "border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px", children: [
      /* @__PURE__ */ jsxDEV("h3", { style: "margin:0 0 4px", children: "Connect Telegram" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin:0 0 10px;font-size:13px;color:var(--ink-3)", children: "Create a bot with @BotFather, add it to your channel as admin, and use the channel @username or numeric chat id." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return connectTelegram(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Bot token" }),
        /* @__PURE__ */ jsxDEV("input", { name: "botToken", required: true, placeholder: "123456:ABC-DEF..." }),
        /* @__PURE__ */ jsxDEV("label", { children: "Channel / chat id" }),
        /* @__PURE__ */ jsxDEV("input", { name: "chatId", required: true, placeholder: "@mychannel or -1001234567890" }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", id: "tgBtn", children: "Connect" })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { style: "border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px", children: [
      /* @__PURE__ */ jsxDEV("h3", { style: "margin:0 0 4px", children: "Connect Scroll" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin:0 0 10px;font-size:13px;color:var(--ink-3)", children: "Push promos into your Scroll shopping feed (pending review). Needs a video generator to be configured before it can auto-post." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return connectScroll(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Ingest URL" }),
        /* @__PURE__ */ jsxDEV("input", { name: "ingestUrl", required: true, placeholder: "https://scroll-feed.example.com/api/ingest" }),
        /* @__PURE__ */ jsxDEV("label", { children: "Ingest key" }),
        /* @__PURE__ */ jsxDEV("input", { name: "ingestKey", required: true, placeholder: "your Scroll ingest key" }),
        /* @__PURE__ */ jsxDEV("label", { children: "Merchant handle (optional)" }),
        /* @__PURE__ */ jsxDEV("input", { name: "merchantHandle", placeholder: "@yourbrand" }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", id: "scrBtn", children: "Connect" })
      ] })
    ] })
  ] }) }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-brands", title: "Brands", sub: "Every brand this account runs, and the sample data you can explore the product with.", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Your brands" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Deleting a brand also removes its posts and their recorded results. This cannot be undone." }),
      /* @__PURE__ */ jsxDEV("div", { id: "brandList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "demoCard", class: "card", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Explore with demo data" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Adds a sample brand + posts + results so you can explore the product. Great for a quick tour or a demo." }),
      /* @__PURE__ */ jsxDEV("button", { type: "button", id: "demoBtn", onclick: "seedDemo(this)", children: "Load demo data" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-billing", title: "Plan & billing", sub: "What you are on, what you have used this month, and what the next tier lifts.", children: /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Plan & billing" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Your subscription and monthly usage." }),
    /* @__PURE__ */ jsxDEV("div", { id: "billingBanner" }),
    /* @__PURE__ */ jsxDEV("div", { id: "billingBox", style: "display:grid;gap:14px", children: [
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("span", { style: "color:var(--ink-3)", children: "Current plan:" }),
        " ",
        /* @__PURE__ */ jsxDEV("strong", { id: "b_plan", children: "\u2014" }),
        " ",
        /* @__PURE__ */ jsxDEV("span", { id: "b_status", class: "pill", style: "display:none" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { id: "usageMeters", class: "pm-usage", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "billingActions", class: "pm-row", style: "margin-top:14px", children: [
      /* @__PURE__ */ jsxDEV("button", { type: "button", id: "manageBtn", onclick: "openPortal()", style: "display:none", children: "Manage subscription" }),
      /* @__PURE__ */ jsxDEV("span", { id: "billingNote", class: "pm-note", style: "display:none", children: "Billing isn't enabled on this workspace yet." })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "upgradeWrap", style: "display:none;margin-top:4px", children: [
      /* @__PURE__ */ jsxDEV("hr", { class: "pm-rule" }),
      /* @__PURE__ */ jsxDEV("h3", { style: "margin:0 0 4px", children: "Upgrade" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin:0 0 10px;font-size:13px;color:var(--ink-3)", children: "Move to a higher tier \u2014 you'll go to secure checkout." }),
      /* @__PURE__ */ jsxDEV("div", { id: "planCards", style: "display:grid;gap:10px", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 2 }) })
    ] })
  ] }) }),
  /* @__PURE__ */ jsxDEV(Section, { id: "s-danger", title: "Danger zone", sub: "Permanent, immediate, and not undoable. Owners only.", danger: true, children: /* @__PURE__ */ jsxDEV("div", { id: "dangerZone", class: "card", style: "display:none;box-shadow:var(--spec),inset 0 0 0 1px var(--bad);background:var(--bad-wash)", children: [
    /* @__PURE__ */ jsxDEV("h2", { style: "color:var(--bad)", children: "Delete this account" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:6px;color:var(--ink-2)", children: "Deleting your account permanently removes every brand, post, result, and teammate. This cannot be undone." }),
    /* @__PURE__ */ jsxDEV("p", { style: "font-size:14px;color:var(--ink-2)", children: [
      "To confirm, type your account name ",
      /* @__PURE__ */ jsxDEV("strong", { id: "dz_name", children: "\u2014" }),
      " below."
    ] }),
    /* @__PURE__ */ jsxDEV("input", { id: "dzConfirm", placeholder: "account name", style: "max-width:320px", oninput: "dzGate()" }),
    /* @__PURE__ */ jsxDEV("div", { children: /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-danger", id: "dzBtn", onclick: "deleteAccount()", disabled: true, children: "Delete account permanently" }) })
  ] }) }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // THE ESCAPER TRAP, AND HOW IT WAS CLOSED.
      //
      // This page deliberately shipped a '<'-only escaper, because its output was
      // spliced into inline onclick JS strings \u2014 deleteBrand('\u2026'), disconnect('\u2026'),
      // startCheckout('\u2026'). There a value passes through TWO decoders: the HTML
      // attribute parser turns &#39; back into a real ' BEFORE the JS parser sees it,
      // so a "stronger" escaper would have re-opened the hole it looked like it closed.
      //
      // Every one of those handlers is now a data-* attribute read by a delegated
      // listener \u2014 a single decoding context, and dataset hands the value back already
      // decoded. That is what makes it safe for this page to use the shared FULL
      // escaper (& < > " ') from the design module, which it now does.
      var accountName='';
      async function loadAccount(){
        const r=await fetch('/api/account'); if(!r.ok){ location.href='/'; return; }
        const a=await r.json();
        accountName=(a.account&&a.account.name)||'';
        document.getElementById('a_name').textContent=accountName||'\u2014';
        document.getElementById('a_email').textContent=a.email||'\u2014';
        document.getElementById('a_role').textContent=a.role||'\u2014';
        // The billing section's Upgrade/Manage controls reveal off this same role read \u2014
        // the ONE /api/account mechanism, not a second one. applyBillingGate is idempotent
        // and also called by loadBilling, so whichever lands second does the reveal.
        __billingRole=a.role||'';
        applyBillingGate();
        if(a.role==='owner'){
          document.getElementById('dangerZone').style.display='block';
          document.getElementById('dz_name').textContent=accountName;
          // The account name is known now, so re-evaluate the delete gate (it stays
          // disabled \u2014 this only makes the comparison possible at all).
          dzGate();
        }
        if(a.role==='admin'||a.role==='owner'){
          document.getElementById('demoCard').style.display='block';
          document.getElementById('dashShareCard').style.display='block';
          document.getElementById('wlCard').style.display='block';
          document.getElementById('approvalCard').style.display='block';
          document.getElementById('budgetCard').style.display='block';
          loadWhiteLabel();
          loadApprovalPolicy();
          loadBudgetThreshold();
        }
      }
      // Approval policy: read the account's current values, then write only these two
      // fields. The PATCH deliberately omits social_requires_approval \u2014 the route only
      // writes the keys it is sent, so saving the policy cannot disturb the dial.
      async function loadApprovalPolicy(){
        try{
          const r=await fetch('/api/settings'); if(!r.ok) return;
          const s=await r.json();
          document.getElementById('s_approvalsRequired').value=String(s.approvals_required||1);
          document.getElementById('s_allowSelfApprove').checked=s.allow_self_approve!==false;
        }catch(e){}
      }
      async function saveApprovalPolicy(){
        var msg=document.getElementById('s_policyMsg');
        var payload={
          approvals_required:Number(document.getElementById('s_approvalsRequired').value),
          allow_self_approve:document.getElementById('s_allowSelfApprove').checked
        };
        const r=await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok){
          msg.textContent=(await r.json().catch(function(){return {};})).error||'could not save the approval policy';
          await loadApprovalPolicy();
          return;
        }
        msg.textContent='Saved.';
      }
      // BUDGET APPROVAL THRESHOLD. Dollars in the box, CENTS on the wire \u2014 the
      // conversion happens here and only here, and it rounds rather than truncates so
      // typing 10.005 cannot silently become a cent less than the admin meant.
      async function loadBudgetThreshold(){
        try{
          const r=await fetch('/api/settings'); if(!r.ok) return;
          const s=await r.json();
          var cents=Number(s.budget_approval_cents)||0;
          document.getElementById('s_budgetThreshold').value=cents?(cents/100).toFixed(2):'0';
        }catch(e){}
      }
      async function saveBudgetThreshold(){
        var msg=document.getElementById('s_budgetMsg');
        var raw=document.getElementById('s_budgetThreshold').value;
        var dollars=Number(raw);
        // Refuse locally what the API would refuse anyway, so the admin gets the reason
        // next to the field rather than a generic failure. The API is the real gate.
        if(raw===''||!isFinite(dollars)||dollars<0){
          msg.textContent='Enter a whole amount of 0 or more.';
          await loadBudgetThreshold();
          return;
        }
        var cents=Math.round(dollars*100);
        const r=await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({budget_approval_cents:cents})});
        if(!r.ok){
          msg.textContent=(await r.json().catch(function(){return {};})).error||'could not save the budget threshold';
          await loadBudgetThreshold();
          return;
        }
        msg.textContent=cents>0?'Saved \u2014 budgets above $'+(cents/100).toFixed(2)+' now need approval.':'Saved \u2014 budget approval is off.';
        await loadBudgetThreshold();
      }
      // NOTIFICATION PREFERENCES. Every role, always visible: this is about one person's
      // inbox, and the endpoint only ever reads the SESSION user, so there is no id here
      // to tamper with.
      async function loadNotifyPrefs(){
        try{
          const r=await fetch('/api/notifications/prefs'); if(!r.ok) return;
          const p=await r.json();
          // Absent means opted IN \u2014 the same default the server applies.
          document.getElementById('n_approvalDigest').checked=p.approval_digest!==false;
        }catch(e){}
      }
      async function saveNotifyPrefs(){
        var msg=document.getElementById('n_prefMsg');
        var on=document.getElementById('n_approvalDigest').checked;
        const r=await fetch('/api/notifications/prefs',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({approval_digest:on})});
        if(!r.ok){
          msg.textContent=(await r.json().catch(function(){return {};})).error||'could not save your notification preference';
          await loadNotifyPrefs();
          return;
        }
        msg.textContent=on?'Saved \u2014 you will get the daily summary.':'Saved \u2014 daily summary turned off.';
      }
      async function loadWhiteLabel(){
        const r=await fetch('/api/whitelabel'); if(!r.ok) return;
        const d=await r.json();
        document.getElementById('wl_name').value=d.brand_name||'';
        if(d.accent){ document.getElementById('wl_accent').value=d.accent; if(/^#[0-9a-fA-F]{6}$/.test(d.accent)) document.getElementById('wl_accent_picker').value=d.accent; }
        var cur=document.getElementById('wl_logo_current');
        if(d.has_logo){ document.getElementById('wl_logo_img').src='/wl-logo/'+d.account_id+'?t='+Date.now(); }
        cur.style.display=d.has_logo?'block':'none';
      }
      async function saveWhiteLabel(f){ event.preventDefault();
        const btn=document.getElementById('wlBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Saving\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/whitelabel',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({brand_name:d.brand_name||'',accent:d.accent||''})});
          const j=await r.json().catch(function(){return {};});
          if(r.ok){ alert('Branding saved. Your clients will see it on shared dashboards & reports.'); } else { alert(j.error||'Could not save branding'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function uploadWlLogo(f){ event.preventDefault();
        const btn=document.getElementById('wlLogoBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Uploading\u2026';
        try{
          const r=await fetch('/api/whitelabel/logo',{method:'POST',body:new FormData(f)});
          const j=await r.json().catch(function(){return {};});
          if(r.ok){ f.reset(); await loadWhiteLabel(); } else { alert(j.error||'Could not upload logo'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function removeWlLogo(){
        if(!confirm('Remove your logo?')) return;
        const r=await fetch('/api/whitelabel/logo',{method:'DELETE'});
        if(!r.ok){ alert((await r.json().catch(()=>({}))).error||'Could not remove logo'); return; }
        await loadWhiteLabel();
      }
      function showDashLink(url){
        document.getElementById('dashNoLink').style.display='none';
        document.getElementById('dashHasLink').style.display='block';
        document.getElementById('dashUrl').value=url;
        document.getElementById('dashOpen').href=url;
      }
      async function createDashLink(btn){
        if(btn){ btn.disabled=true; btn.textContent='Creating\u2026'; }
        try{
          const r=await fetch('/api/account/dashboard-share',{method:'POST'});
          if(!r.ok){ const j=await r.json().catch(function(){return {};}); alert(j.error||'Could not create link'); return; }
          const j=await r.json();
          showDashLink(j.url);
        } finally { if(btn){ btn.disabled=false; btn.textContent='Share a live link'; } }
      }
      function copyDashLink(){
        var inp=document.getElementById('dashUrl'); inp.select();
        if(navigator.clipboard){ navigator.clipboard.writeText(inp.value); } else { document.execCommand('copy'); }
      }
      async function revokeDashLink(){
        if(!confirm('Revoke this live link? Anyone using it will lose access immediately.')) return;
        const r=await fetch('/api/account/dashboard-share',{method:'DELETE'});
        if(!r.ok){ alert((await r.json().catch(()=>({}))).error||'Could not revoke'); return; }
        document.getElementById('dashHasLink').style.display='none';
        document.getElementById('dashNoLink').style.display='block';
        document.getElementById('dashUrl').value='';
      }
      async function seedDemo(btn){
        if(btn){ btn.disabled=true; btn.textContent='Loading demo\u2026'; }
        try{
          const r=await fetch('/api/account/seed-demo',{method:'POST'});
          if(!r.ok){ const j=await r.json().catch(function(){return {};}); alert(j.error||'Could not load demo data'); if(btn){ btn.disabled=false; btn.textContent='Load demo data'; } return; }
          location.href='/app';
        }catch(e){ alert('Could not load demo data'); if(btn){ btn.disabled=false; btn.textContent='Load demo data'; } }
      }
      // -1 means unlimited on every limit. A named declaration (not an arrow) so the UI
      // test can extract and execute the SHIPPED renderer.
      function fmtLimit(n){ return n===-1?'unlimited':String(n); }
      // ONE usage meter: used against a cap. -1 draws no bar (there is no wall to show),
      // just "\u221E unlimited". A bounded limit draws a proportional bar that turns warn at
      // \u226580% and bad once spent, and the state is doubled in FORM (a "near limit" / "at
      // limit" word) so it survives greyscale. used/cap/pct are COMPUTED NUMBERS and the
      // label is an author constant \u2014 nothing user-controlled reaches this markup, but the
      // label is escaped anyway on principle.
      function meterRow(label,used,limit){
        used=Number(used)||0;
        if(limit===-1){
          return '<div class="pm-usage-row"><div class="lbl">'
            +'<span class="name">'+esc(label)+'</span>'
            +'<b>'+used+' <span class="inf">/ \u221E unlimited</span></b></div></div>';
        }
        var cap=Math.max(Number(limit)||0,0);
        var pct=cap<=0?100:Math.min(100,Math.round((used/cap)*100));
        var state=pct>=100?'full':(pct>=80?'near':'');
        var tag=pct>=100?' <span class="pill pill-bad">at limit</span>'
             :(pct>=80?' <span class="pill pill-warn">near limit</span>':'');
        return '<div class="pm-usage-row"><div class="lbl">'
          +'<span class="name">'+esc(label)+tag+'</span>'
          +'<b>'+used+' / '+cap+'</b></div>'
          +'<div class="pm-meter'+(state?' '+state:'')+'"><i style="width:'+pct+'%"></i></div></div>';
      }
      // One plan card. Named + returns a string so the UI test can run it against a
      // hostile plan name; every dynamic value is esc()'d and the plan key rides a
      // data-* attribute read by the delegated listener below \u2014 never an inline onclick,
      // where an escaped quote decodes back to a real one (the escaper trap up top).
      function planCardHtml(p,currentKey){
        var current=p.key===currentKey;
        var lim=p.limits||{};
        var meta=fmtLimit(lim.brands)+' brands \xB7 '+fmtLimit(lim.generationsPerMonth)+' generations/mo \xB7 '+fmtLimit(lim.members)+' members \xB7 '+fmtLimit(lim.connections)+' channels';
        var btn=current
          ? '<span class="pill pill-ok">Current plan</span>'
          : (p.key==='free' ? '' : '<button type="button" class="btn btn-accent planUp" data-plan="'+esc(p.key)+'">Upgrade to '+esc(p.name)+'</button>');
        return '<div class="pm-inset'+(current?' current':'')+'" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap'
          +(current?';box-shadow:var(--spec),inset 0 0 0 1px var(--accent)':'')+'">'
          +'<div style="flex:1;min-width:200px"><strong>'+esc(p.name)+'</strong> <span class="muted">'+esc(p.priceLabel)+'</span>'
          +'<div class="pm-meta" style="margin-top:3px">'+esc(meta)+'</div></div>'
          +btn+'</div>';
      }
      // Status treatment: a small pill by the plan name always, plus a full banner for
      // the two states that need action. Copy is author-written; state is a known enum
      // from the server, escaped anyway. Access is a function of PLAN not status, so both
      // past_due and canceling still show the paid plan \u2014 the banner just names the risk.
      function renderBillingStatus(d){
        var st=(d&&d.status)||'active';
        var pill=document.getElementById('b_status');
        if(st==='active'){ pill.style.display='none'; pill.textContent=''; pill.className='pill'; }
        else { pill.style.display=''; pill.textContent=st.replace('_',' ');
          pill.className='pill '+(st==='past_due'?'pill-bad':(st==='canceling'?'pill-warn':'')); }
        var el=document.getElementById('billingBanner');
        if(st==='past_due'){
          el.innerHTML='<div class="pm-banner bad" style="margin-bottom:14px"><div>'
            +'<b>Your last payment failed.</b> Update your card to avoid losing your plan.</div></div>';
        } else if(st==='canceling'){
          el.innerHTML='<div class="pm-banner warn" style="margin-bottom:14px"><div>'
            +'<b>Your plan ends on the next billing date.</b> You will move to Free unless you resume it.</div></div>';
        } else { el.innerHTML=''; }
      }
      // Upgrade/Manage are admin-only and mirror the API's own gate. Billing state and the
      // role each arrive from their own fetch, in either order, so this is idempotent and
      // called by BOTH \u2014 it only acts once __billing is in hand.
      var __billing=null, __billingRole=null;
      function applyBillingGate(){
        if(!__billing) return;
        var d=__billing;
        var isAdmin=(__billingRole==='admin'||__billingRole==='owner');
        var manage=document.getElementById('manageBtn');
        var note=document.getElementById('billingNote');
        var upWrap=document.getElementById('upgradeWrap');
        if(!d.configured){
          // Plan + usage still work; the buttons would not, so replace them with a note.
          upWrap.style.display='none';
          manage.style.display='none';
          note.style.display=isAdmin?'':'none';
          return;
        }
        note.style.display='none';
        upWrap.style.display=isAdmin?'':'none';
        if(isAdmin) document.getElementById('planCards').innerHTML=(d.plans||[]).map(function(p){ return planCardHtml(p,d.plan); }).join('');
        // Manage needs an existing subscription \u2014 otherwise the portal 400s with subscribe:true.
        manage.style.display=(isAdmin&&d.hasSubscription)?'':'none';
      }
      async function loadBilling(){
        const r=await fetch('/api/billing/status');
        if(!r.ok){ document.getElementById('usageMeters').innerHTML='<p class="pm-note">Could not load your plan \u2014 refresh to try again.</p>'; return; }
        const d=await r.json();
        __billing=d;
        document.getElementById('b_plan').textContent=d.planName||d.plan||'Free';
        renderBillingStatus(d);
        var lim=d.limits||{}, use=d.usage||{};
        document.getElementById('usageMeters').innerHTML=[
          meterRow('Generations this month',use.generations,lim.generationsPerMonth),
          meterRow('Brands',use.brands,lim.brands),
          meterRow('Team members',use.members,lim.members),
          meterRow('Connected channels',use.connections,lim.connections)
        ].join('');
        applyBillingGate();
      }
      // data-* + delegation. See the escaper note at the top of this script: an id inside
      // an inline onclick is decoded twice, which is exactly what kept this page on a
      // weaker escaper before.
      document.getElementById('planCards').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('.planUp'):null;
        if(b) startCheckout(b.dataset.plan);
      });
      async function startCheckout(plan){
        const r=await fetch('/api/billing/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({plan:plan})});
        if(r.ok){ const j=await r.json(); if(j.url){ location.href=j.url; return; } }
        if(r.status===503){ alert("Billing isn't turned on yet."); return; }
        alert((await r.json().catch(()=>({}))).error||'Could not start checkout');
      }
      // Manage subscription -> Stripe's own portal. A 400 { subscribe:true } means the
      // account never checked out, so there is nothing to manage yet \u2014 point them at
      // Upgrade instead of dead-ending on an error.
      async function openPortal(){
        const r=await fetch('/api/billing/portal',{method:'POST'});
        if(r.ok){ const j=await r.json(); if(j.url){ location.href=j.url; return; } }
        if(r.status===503){ alert("Billing isn't turned on yet."); return; }
        if(r.status===400){
          const j=await r.json().catch(()=>({}));
          if(j.subscribe){
            alert('You are not subscribed yet \u2014 pick a plan below to upgrade.');
            var up=document.getElementById('upgradeWrap');
            if(up&&up.style.display!=='none') up.scrollIntoView({behavior:'smooth'});
            return;
          }
        }
        alert((await r.json().catch(()=>({}))).error||'Could not open the billing portal');
      }
      async function loadBrands(){
        const r=await fetch('/api/brand/list');
        if(!r.ok){ document.getElementById('brandList').innerHTML='<p class="pm-note">Could not load your brands \u2014 refresh to try again.</p>'; return; }
        const {brands}=await r.json();
        // The NAME travels in a data-* attribute too, rather than being escaped for
        // HTML and then re-escaped for a JS string literal \u2014 the double-escaping dance
        // that used to live here and was one typo away from being an XSS.
        document.getElementById('brandList').innerHTML=(brands||[]).map(function(b){
          return '<div class="pm-item" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
            +'<span style="flex:1;min-width:180px;font-weight:560">'+esc(b.name)+'</span>'
            +'<button type="button" class="btn btn-sm btn-danger brandDel" data-brand-id="'+esc(b.id)+'" data-brand-name="'+esc(b.name)+'">Delete</button>'
            +'</div>';
        }).join('') || '<div class="pm-empty"><strong>No brands yet</strong>Create one in the Studio.</div>';
      }
      document.getElementById('brandList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('.brandDel'):null;
        if(b) deleteBrand(b.dataset.brandId,b.dataset.brandName||'');
      });
      async function changePw(f){ event.preventDefault();
        const btn=document.getElementById('pwBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Updating\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/account/password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(r.ok){ alert('Password updated'); f.reset(); } else { alert(j.error||'Could not update password'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function deleteBrand(id,name){
        if(!confirm('Delete "'+name+'"? This removes its posts and results. This cannot be undone.')) return;
        const r=await fetch('/api/brand/'+id,{method:'DELETE'});
        if(!r.ok){ alert((await r.json()).error||'Could not delete brand'); return; }
        await loadBrands();
      }
      async function loadConnections(){
        const r=await fetch('/api/connections');
        if(!r.ok){ document.getElementById('connList').innerHTML='<p class="pm-note">Could not load your channels \u2014 refresh to try again.</p>'; return; }
        const d=await r.json();
        const conns=d.connections||[];
        document.getElementById('connList').innerHTML=conns.length? conns.map(function(x){
          return '<div class="pm-item" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
            +'<span style="flex:1;min-width:180px;font-weight:560">'+esc(x.platform)
              +' <span class="pill pill-ok">connected</span></span>'
            +'<button type="button" class="btn btn-sm btn-danger connDel" data-platform="'+esc(x.platform)+'">Disconnect</button>'
            +'</div>';
        }).join('') : '<div class="pm-empty"><strong>No channels connected yet</strong>Connect one below to publish for real.</div>';
      }
      document.getElementById('connList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('.connDel'):null;
        if(b) disconnect(b.dataset.platform);
      });
      async function connectTelegram(f){ event.preventDefault();
        const btn=document.getElementById('tgBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Connecting\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/connections/telegram',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(r.ok){ alert('Telegram connected'); f.reset(); await loadConnections(); } else { alert(j.error||'Could not connect'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function connectScroll(f){ event.preventDefault();
        const btn=document.getElementById('scrBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Connecting\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          if(!d.merchantHandle) delete d.merchantHandle;
          const r=await fetch('/api/connections/scroll',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(r.ok){ alert('Scroll connected'); f.reset(); await loadConnections(); } else { alert(j.error||'Could not connect'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function disconnect(platform){
        if(!confirm('Disconnect '+platform+'? Publishing to it will fall back to the placeholder.')) return;
        const r=await fetch('/api/connections/'+encodeURIComponent(platform),{method:'DELETE'});
        if(!r.ok){ alert((await r.json()).error||'Could not disconnect'); return; }
        await loadConnections();
      }
      // THE DANGER GATE. The button is born disabled and only arms once the typed name
      // matches the account's exactly \u2014 one more thing that has to be true before an
      // unrecoverable action is even clickable. It does not replace the confirm() or
      // the server's check below; all three still run.
      function dzGate(){
        var btn=document.getElementById('dzBtn'); if(!btn) return;
        var typed=(document.getElementById('dzConfirm').value||'').trim();
        btn.disabled=!(accountName&&typed===accountName);
      }
      async function deleteAccount(){
        const typed=document.getElementById('dzConfirm').value.trim();
        if(typed!==accountName){ alert('Type your account name exactly to confirm.'); return; }
        if(!confirm('Permanently delete this account and ALL its data? This cannot be undone.')) return;
        const btn=document.getElementById('dzBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Deleting\u2026';
        const r=await fetch('/api/account',{method:'DELETE'});
        if(r.ok){ location.href='/'; return; }
        btn.textContent=label; dzGate();
        alert((await r.json()).error||'Could not delete account');
      }
      loadAccount(); loadBilling(); loadBrands(); loadConnections(); loadNotifyPrefs();
    ` } })
] }), "Settings");
var Join = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Join your team \u2014 PUSH Marketing System", children: [
  /* @__PURE__ */ jsxDEV("div", { class: "pm-panel", style: "max-width:420px;margin:clamp(40px,9vh,96px) auto", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "Invitation" }),
    /* @__PURE__ */ jsxDEV("h2", { children: "Set your password to join" }),
    /* @__PURE__ */ jsxDEV("div", { id: "joinForm", children: [
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:16px", children: "Choose a password to accept your invite." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return accept(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { for: "join-password", children: "Password" }),
        /* @__PURE__ */ jsxDEV("input", { id: "join-password", type: "password", name: "password", required: true, minlength: 6, placeholder: "at least 6 characters" }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-lg btn-accent", id: "joinBtn", style: "width:100%;margin-top:12px", children: "Join" })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "joinInvalid", class: "pm-note", style: "display:none", children: "Invalid or missing invite link." })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      var token=new URLSearchParams(location.search).get('token');
      if(!token){
        document.getElementById('joinForm').style.display='none';
        document.getElementById('joinInvalid').style.display='block';
      }
      async function accept(f){ event.preventDefault();
        const btn=document.getElementById('joinBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Joining\u2026';
        try{
          const password=new FormData(f).get('password');
          const r=await fetch('/auth/accept-invite',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token,password})});
          if(r.ok){ location.href='/app'; return false; }
          alert((await r.json()).error||'Could not accept invite');
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
    ` } })
] }), "Join");
var Login = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Log in \u2014 PUSH Marketing System", children: [
  /* @__PURE__ */ jsxDEV("div", { class: "pm-panel", style: "max-width:420px;margin:clamp(40px,9vh,96px) auto", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "Welcome back" }),
    /* @__PURE__ */ jsxDEV("h2", { children: "Log in to your marketing department" }),
    /* @__PURE__ */ jsxDEV("form", { method: "post", action: "/auth/login", onsubmit: "return doLogin(this)", children: [
      /* @__PURE__ */ jsxDEV("label", { for: "login-email", children: "Email" }),
      /* @__PURE__ */ jsxDEV("input", { id: "login-email", type: "email", name: "email", required: true, placeholder: "you@company.com" }),
      /* @__PURE__ */ jsxDEV("label", { for: "login-password", children: "Password" }),
      /* @__PURE__ */ jsxDEV("input", { id: "login-password", type: "password", name: "password", required: true }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin:8px 0 0", children: /* @__PURE__ */ jsxDEV("a", { href: "/forgot", style: "color:var(--accent-ink);font-weight:600;font-size:13px", children: "Forgot your password?" }) }),
      /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-lg btn-accent", id: "loginBtn", style: "width:100%;margin-top:14px", children: "Log in" })
    ] }),
    /* @__PURE__ */ jsxDEV("p", { id: "loginErr", class: "pm-note", "aria-live": "polite", style: "color:var(--bad);display:none;margin-top:10px" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin:16px 0 0;text-align:center;font-size:13.5px;color:var(--ink-3)", children: [
      "New here? ",
      /* @__PURE__ */ jsxDEV("a", { href: "/#start", style: "color:var(--accent-ink);font-weight:600", children: "Create an account" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      async function doLogin(f){ event.preventDefault();
        var err=document.getElementById('loginErr'); err.style.display='none'; err.textContent='';
        var btn=document.getElementById('loginBtn'); var label=btn.textContent;
        btn.disabled=true; btn.textContent='Logging in\u2026';
        try{
          var d=Object.fromEntries(new FormData(f).entries());
          var r=await fetch('/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          if(r.ok){ location.href='/app'; return false; }
          var j={}; try{ j=await r.json(); }catch(e){}
          // The error message lands via textContent, never innerHTML \u2014 the server-supplied
          // string is data, and this page draws it as text.
          err.textContent=(j&&j.error)?j.error:'Could not log in.'; err.style.display='block';
        }catch(e){ err.textContent='Could not reach the server. Try again.'; err.style.display='block'; }
        finally{ btn.disabled=false; btn.textContent=label; }
        return false; }
    ` } })
] }), "Login");
var Forgot = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Reset your password \u2014 PUSH Marketing System", children: [
  /* @__PURE__ */ jsxDEV("div", { class: "pm-panel", style: "max-width:420px;margin:clamp(40px,9vh,96px) auto", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "Password reset" }),
    /* @__PURE__ */ jsxDEV("h2", { children: "Forgot your password?" }),
    /* @__PURE__ */ jsxDEV("div", { id: "fpForm", children: [
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:16px", children: "Enter your email and we'll send you a link to set a new one." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return requestReset(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { for: "fp-email", children: "Email" }),
        /* @__PURE__ */ jsxDEV("input", { id: "fp-email", type: "email", name: "email", required: true, placeholder: "you@company.com" }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-lg btn-accent", id: "fpBtn", style: "width:100%;margin-top:12px", children: "Send reset link" })
      ] }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin:16px 0 0;text-align:center;font-size:13.5px;color:var(--ink-3)", children: [
        "Remembered it? ",
        /* @__PURE__ */ jsxDEV("a", { href: "/login", style: "color:var(--accent-ink);font-weight:600", children: "Log in" })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "fpDone", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:16px", children: "If that email has an account, we've sent a reset link \u2014 check your inbox. The link expires shortly, so use it soon." }),
      /* @__PURE__ */ jsxDEV("a", { class: "btn btn-lg", href: "/login", style: "width:100%", children: "Back to log in" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      async function requestReset(f){ event.preventDefault();
        var btn=document.getElementById('fpBtn'); btn.disabled=true; btn.textContent='Sending\u2026';
        var email=new FormData(f).get('email');
        try{
          await fetch('/auth/forgot-password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:email})});
        }catch(e){}
        // ALWAYS the same confirmation, shown once the request completes. We NEVER read the
        // response to learn whether the address has an account here \u2014 the API answers the
        // same either way on purpose, and branching the message would rebuild the exact
        // enumeration oracle the endpoint was built to deny.
        document.getElementById('fpForm').style.display='none';
        document.getElementById('fpDone').style.display='block';
        return false; }
    ` } })
] }), "Forgot");
var Reset = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Set a new password \u2014 PUSH Marketing System", children: [
  /* @__PURE__ */ jsxDEV("div", { class: "pm-panel", style: "max-width:420px;margin:clamp(40px,9vh,96px) auto", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "Password reset" }),
    /* @__PURE__ */ jsxDEV("h2", { children: "Set a new password" }),
    /* @__PURE__ */ jsxDEV("div", { id: "rsForm", children: [
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:16px", children: "Choose a new password for your account." }),
      /* @__PURE__ */ jsxDEV("form", { onsubmit: "return submitReset(this)", children: [
        /* @__PURE__ */ jsxDEV("label", { for: "rs-password", children: "New password" }),
        /* @__PURE__ */ jsxDEV("input", { id: "rs-password", type: "password", name: "password", required: true, minlength: 6, placeholder: "at least 6 characters" }),
        /* @__PURE__ */ jsxDEV("label", { for: "rs-confirm", children: "Confirm password" }),
        /* @__PURE__ */ jsxDEV("input", { id: "rs-confirm", type: "password", name: "confirm", required: true, minlength: 6, placeholder: "re-enter it" }),
        /* @__PURE__ */ jsxDEV("p", { id: "rsErr", class: "pm-note", "aria-live": "polite", style: "color:var(--bad);display:none;margin-top:8px" }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-lg btn-accent", id: "rsBtn", style: "width:100%;margin-top:12px", children: "Set new password" })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "rsDone", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", style: "margin-bottom:16px", children: "Your password is changed, and every other session was signed out. Log in with your new password." }),
      /* @__PURE__ */ jsxDEV("a", { class: "btn btn-lg btn-accent", href: "/login", style: "width:100%", children: "Go to log in" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { id: "rsInvalid", class: "pm-note", style: "display:none", children: [
      "This reset link is invalid or missing. ",
      /* @__PURE__ */ jsxDEV("a", { href: "/forgot", style: "color:var(--accent-ink);font-weight:600", children: "Request a new one" }),
      "."
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // The token is read from the URL and kept in a closure variable \u2014 it never touches
      // the markup. A missing token is a dead page, so say so instead of posting nothing.
      var token=new URLSearchParams(location.search).get('token');
      if(!token){
        document.getElementById('rsForm').style.display='none';
        document.getElementById('rsInvalid').style.display='block';
      }
      async function submitReset(f){ event.preventDefault();
        var err=document.getElementById('rsErr'); err.style.display='none'; err.textContent='';
        var fd=new FormData(f); var password=fd.get('password'), confirm=fd.get('confirm');
        // Client-side courtesy checks that mirror signup's rule (MIN_PASSWORD_LENGTH=6);
        // the server is the real gate and re-checks both.
        if(String(password).length<6){ err.textContent='Password must be at least 6 characters.'; err.style.display='block'; return false; }
        if(password!==confirm){ err.textContent='Those passwords do not match.'; err.style.display='block'; return false; }
        var btn=document.getElementById('rsBtn'); var label=btn.textContent;
        btn.disabled=true; btn.textContent='Saving\u2026';
        try{
          var r=await fetch('/auth/reset-password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:token,password:password})});
          if(r.ok){
            document.getElementById('rsForm').style.display='none';
            document.getElementById('rsDone').style.display='block';
            return false;
          }
          var j={}; try{ j=await r.json(); }catch(e){}
          // Show the API's ACTUAL reason via textContent \u2014 an expired link tells them to
          // request a new one; a password-rule message tells them to pick a stronger one.
          err.textContent=(j&&j.error)?j.error:'Could not reset your password. Request a new link.';
          err.style.display='block';
        }catch(e){ err.textContent='Could not reach the server. Try again.'; err.style.display='block'; }
        finally{ btn.disabled=false; btn.textContent=label; }
        return false; }
    ` } })
] }), "Reset");
var Research = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Research \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/research" }), children: [
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Research",
      title: "Know before you write",
      lede: "Market reports, competitor teardowns, personas, benchmarks and a content strategy \u2014 every one grounded in a real source or in your own numbers.",
      children: /* @__PURE__ */ jsxDEV(SecNav, { items: [
        { href: "#r-market", label: "The market" },
        { href: "#r-buyer", label: "The buyer" },
        { href: "#r-plan", label: "The plan" },
        { href: "#r-library", label: "Saved reports" }
      ] })
    }
  ),
  /* @__PURE__ */ jsxDEV(Section, { id: "r-market", title: "Understand the market", sub: "Where you are playing, who else is on the pitch, and how your own numbers compare. Every figure here is traced to a source you gave it.", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Market Report" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Give it a topic plus your own source links, and it writes a cited market report. Every figure is pulled from a real source and cited \u2014 nothing is invented." }),
      /* @__PURE__ */ jsxDEV("input", { id: "mktTopic", placeholder: "Topic \u2014 e.g. Cooking sprays in Saudi Arabia", style: "width:100%;margin:0 0 8px" }),
      /* @__PURE__ */ jsxDEV("textarea", { id: "mktUrls", placeholder: "Source URLs \u2014 one per line (reports, articles, data pages)", rows: 4, style: "width:100%;margin:0 0 8px" }),
      /* @__PURE__ */ jsxDEV("label", { style: "display:flex;gap:8px;align-items:center;font-size:14px;color:var(--ink-2);margin:0 0 8px", children: [
        /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "mktSearch", style: "margin:0;width:auto" }),
        " No links handy? Search the web instead"
      ] }),
      /* @__PURE__ */ jsxDEV("button", { type: "button", id: "mktBtn", onclick: "buildMarket()", children: "Build market report" }),
      /* @__PURE__ */ jsxDEV("p", { id: "mktNote", style: "font-size:12px;color:var(--ink-3);margin:8px 0 0;min-height:1em" }),
      /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:10px 0 0", children: "Grounded & cited: every number links back to the source it came from. That's the credibility." }),
      /* @__PURE__ */ jsxDEV("div", { id: "marketReport" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Competitor Insights" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Point it at a competitor's website. It reads the real page and produces a grounded teardown." }),
      /* @__PURE__ */ jsxDEV("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center", children: [
        /* @__PURE__ */ jsxDEV("input", { id: "compUrl", placeholder: "https://competitor.com", style: "flex:1;min-width:220px;margin:0" }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", id: "compBtn", onclick: "analyze()", children: "Analyze competitor" })
      ] }),
      /* @__PURE__ */ jsxDEV("p", { id: "compNote", style: "font-size:12px;color:var(--ink-3);margin:8px 0 0;min-height:1em" }),
      /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:10px 0 0", children: "Analysis is based on the competitor's public website \u2014 grounded, not guessed." }),
      /* @__PURE__ */ jsxDEV("div", { id: "compReport" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "Benchmarks" }),
      /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Your REAL numbers (followers, ROI, ROAS, CTR from your own data) against industry norms." }),
      /* @__PURE__ */ jsxDEV("input", { id: "bmTopic", placeholder: "Industry / topic \u2014 e.g. Cooking sprays in Saudi Arabia", style: "width:100%;margin:0 0 8px" }),
      /* @__PURE__ */ jsxDEV("textarea", { id: "bmUrls", placeholder: "Industry source URLs \u2014 one per line (benchmark reports, articles with real figures)", rows: 3, style: "width:100%;margin:0 0 8px" }),
      /* @__PURE__ */ jsxDEV("button", { type: "button", id: "bmBtn", onclick: "buildBenchmark()", children: "Benchmark me" }),
      /* @__PURE__ */ jsxDEV("p", { id: "bmNote", style: "font-size:12px;color:var(--ink-3);margin:8px 0 0;min-height:1em" }),
      /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--bad);margin:10px 0 0", children: [
        /* @__PURE__ */ jsxDEV("strong", { children: "Add industry source URLs for grounded benchmarks;" }),
        ' without sources, "typical" values are rough estimates, clearly flagged.'
      ] }),
      /* @__PURE__ */ jsxDEV("div", { id: "benchmarkReport" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV(Section, { id: "r-buyer", title: "Understand the buyer", sub: "Who you are writing for. Built from this brand's own Brain rather than from a generic template.", children: /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Audience Personas" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Turns your brand's own Brain (audience, voice, offers) into 2-4 realistic buyer personas. Grounded in what you've told us about this brand \u2014 not generic guesses." }),
    /* @__PURE__ */ jsxDEV("textarea", { id: "perNotes", placeholder: "Optional notes \u2014 anything to steer the personas (e.g. focus on B2B caf\xE9 owners, or a new product line)", rows: 3, style: "width:100%;margin:0 0 8px" }),
    /* @__PURE__ */ jsxDEV("button", { type: "button", id: "perBtn", onclick: "buildPersonas()", children: "Generate personas" }),
    /* @__PURE__ */ jsxDEV("p", { id: "perNote", style: "font-size:12px;color:var(--ink-3);margin:8px 0 0;min-height:1em" }),
    /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:10px 0 0", children: "Uses your active brand's Brain \u2014 set it up under Brand for sharper personas." }),
    /* @__PURE__ */ jsxDEV("div", { id: "personasReport" })
  ] }) }),
  /* @__PURE__ */ jsxDEV(Section, { id: "r-plan", title: "Turn it into a plan", sub: "The strategist above the generator: everything above, resolved into pillars, cadence and a calendar you can generate straight from.", children: /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Content Strategy" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "The strategist above the generator. Turns your brand's Brain and its top ROI performers into a plan \u2014 positioning, content pillars, cadence, angles, and a starter calendar you can generate from." }),
    /* @__PURE__ */ jsxDEV("textarea", { id: "stratNotes", placeholder: "Optional notes / goals \u2014 anything to steer the strategy (e.g. push weekend brunch, launch a new product line)", rows: 3, style: "width:100%;margin:0 0 8px" }),
    /* @__PURE__ */ jsxDEV("button", { type: "button", id: "stratBtn", onclick: "buildStrategy()", children: "Build my strategy" }),
    /* @__PURE__ */ jsxDEV("p", { id: "stratNote", style: "font-size:12px;color:var(--ink-3);margin:8px 0 0;min-height:1em" }),
    /* @__PURE__ */ jsxDEV("p", { style: "font-size:12px;color:var(--ink-3);margin:10px 0 0", children: "Grounded in your active brand's Brain and its real ROI winners \u2014 every calendar idea feeds straight into the post generator." }),
    /* @__PURE__ */ jsxDEV("div", { id: "strategyReport" })
  ] }) }),
  /* @__PURE__ */ jsxDEV(Section, { id: "r-library", title: "Saved reports", sub: "Everything this account has already run. Open one, share it as a read-only link, or delete it.", children: /* @__PURE__ */ jsxDEV("div", { class: "card", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Saved reports" }),
    /* @__PURE__ */ jsxDEV("p", { style: "margin-top:0;color:var(--ink-3)", children: "Every teardown you've run." }),
    /* @__PURE__ */ jsxDEV("div", { id: "reportList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) })
  ] }) }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // THE ESCAPER TRAP, AND HOW IT WAS CLOSED \u2014 the same story as Settings.
      //
      // This page shipped a '<'-only escaper because esc(d.url) and report ids were
      // spliced into inline onclick JS strings (copyShare('\u2026'), viewReport('\u2026')),
      // where a value is decoded TWICE \u2014 the HTML attribute parser turns &#39; back
      // into a real quote before the JS parser ever sees it. Every one of those is now
      // a data-* attribute read by a delegated listener, so this page can and does use
      // the shared FULL escaper (& < > " ') from the design module.
      function list(title,items){
        if(!items||!items.length) return '';
        return '<div style="flex:1;min-width:200px"><h3 style="margin:0 0 7px;font-size:14px">'+esc(title)+'</h3>'
          +'<ul style="margin:0;padding-left:18px;color:var(--ink-2);font-size:14px;line-height:1.55">'
          +items.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></div>';
      }
      function renderReport(rep){
        if(!rep){ return '<p style="color:var(--ink-3)">Nothing to show.</p>'; }
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +'<h3 style="margin:0 0 4px;font-size:18px">'+esc(rep.name||'Competitor')+'</h3>'
          +(rep.positioning?'<p style="margin:0 0 12px;color:var(--ink-2)">'+esc(rep.positioning)+'</p>':'')
          +'<div style="display:flex;gap:18px;flex-wrap:wrap">'
          +list('Offerings',rep.offerings)
          +list('Strengths',rep.strengths)
          +list('Weaknesses',rep.weaknesses)
          +list('Opportunities for us',rep.opportunities_for_us)
          +'</div></div>';
      }
      function renderMarket(rep){
        if(!rep){ return '<p style="color:var(--ink-3)">Nothing to show.</p>'; }
        var cites='';
        if(rep.citations&&rep.citations.length){
          cites='<div style="margin-top:14px"><h3 style="margin:0 0 6px;font-size:15px">Sources &amp; citations</h3>'
            +'<ul style="margin:0;padding-left:18px;color:var(--ink-2);font-size:13px;line-height:1.6">'
            +rep.citations.map(function(c){
                var host=c.source; try{host=new URL(c.source).hostname;}catch(e){}
                return '<li>'+esc(c.claim)+' \u2014 <a href="'+encodeURI(c.source)+'" target="_blank" rel="noopener" style="color:var(--accent-ink)">'+esc(host)+'</a></li>';
              }).join('')+'</ul></div>';
        } else if(rep.sources&&rep.sources.length){
          cites='<div style="margin-top:14px"><h3 style="margin:0 0 6px;font-size:15px">Sources</h3>'
            +'<ul style="margin:0;padding-left:18px;color:var(--ink-2);font-size:13px;line-height:1.6">'
            +rep.sources.map(function(s){ var host=s; try{host=new URL(s).hostname;}catch(e){} return '<li><a href="'+encodeURI(s)+'" target="_blank" rel="noopener" style="color:var(--accent-ink)">'+esc(host)+'</a></li>'; }).join('')+'</ul></div>';
        }
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +'<h3 style="margin:0 0 4px;font-size:18px">'+esc(rep.topic||'Market report')+'</h3>'
          +(rep.overview?'<p style="margin:0 0 12px;color:var(--ink-2)">'+esc(rep.overview)+'</p>':'')
          +'<div style="background:var(--glass-2);border-radius:var(--r-inner);padding:12px 14px;margin:0 0 14px">'
          +'<div style="font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--ink-3)">Size &amp; growth</div>'
          +'<div style="font-size:16px;color:var(--ink);font-weight:600;margin-top:2px">'+esc(rep.size_and_growth||'not stated in sources')+'</div></div>'
          +'<div style="display:flex;gap:18px;flex-wrap:wrap">'
          +list('Trends',rep.trends)
          +list('Segments',rep.segments)
          +list('Opportunities',rep.opportunities)
          +'</div>'+cites+'</div>';
      }
      function renderPersonas(rep){
        if(!rep||!rep.personas||!rep.personas.length){ return '<p style="color:var(--ink-3)">No personas to show.</p>'; }
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +rep.personas.map(function(p){
            return '<div style="background:var(--glass-2);border-radius:var(--r-inner);padding:14px 16px;margin:0 0 12px">'
              +'<h3 style="margin:0 0 4px;font-size:17px">'+esc(p.name||'Persona')+'</h3>'
              +(p.snapshot?'<p style="margin:0 0 10px;color:var(--ink-2);font-size:14px">'+esc(p.snapshot)+'</p>':'')
              +'<div style="display:flex;gap:18px;flex-wrap:wrap">'
              +list('Goals',p.goals)+list('Pains',p.pains)+list('Channels',p.channels)+list('Hooks',p.hooks)
              +'</div></div>';
          }).join('')+'</div>';
      }
      function renderBenchmark(rep){
        if(!rep){ return '<p style="color:var(--ink-3)">Nothing to show.</p>'; }
        var rows=(rep.rows||[]).map(function(r){
          var typ;
          if(r.grounded&&r.source){
            var host=r.source; try{host=new URL(r.source).hostname;}catch(e){}
            typ=esc(r.typical)+' <a href="'+encodeURI(r.source)+'" target="_blank" rel="noopener" style="color:var(--accent-ink);font-size:12px">('+esc(host)+')</a>';
          } else {
            typ=esc(r.typical)+' <span style="font-size:11px;font-weight:600;color:var(--warn);background:var(--warn-wash);border-radius:8px;padding:1px 7px;margin-left:4px">estimate \u2014 no source</span>';
          }
          return '<tr style="border-top:1px solid var(--hairline-2)">'
            +'<td style="padding:8px 10px;color:var(--ink);font-weight:600">'+esc(r.metric)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(r.yours)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+typ+(r.note?'<div style="font-size:11px;color:var(--ink-3);margin-top:2px">'+esc(r.note)+'</div>':'')+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(r.verdict)+'</td></tr>';
        }).join('');
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +(rep.summary?'<p style="margin:0 0 12px;color:var(--ink-2)">'+esc(rep.summary)+'</p>':'')
          +'<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px">'
          +'<thead><tr style="text-align:left;color:var(--ink-3);font-size:12px;text-transform:uppercase;letter-spacing:.04em">'
          +'<th style="padding:6px 10px">Metric</th><th style="padding:6px 10px">You</th><th style="padding:6px 10px">Typical</th><th style="padding:6px 10px">Verdict</th></tr></thead>'
          +'<tbody>'+(rows||'<tr><td colspan="4" style="padding:8px 10px;color:var(--ink-3)">No rows.</td></tr>')+'</tbody></table></div>'
          +'<p style="font-size:12px;color:var(--ink-3);margin:10px 0 0">"Typical" figures are only marked grounded when they come from a source you provided; everything else is flagged as an estimate.</p></div>';
      }
      function renderStrategy(rep){
        if(!rep){ return '<p style="color:var(--ink-3)">Nothing to show.</p>'; }
        var pillars=(rep.pillars||[]).map(function(p){
          return '<div style="background:var(--glass-2);border-radius:var(--r-inner);padding:12px 14px;margin:0 0 8px">'
            +'<div style="color:var(--ink);font-weight:600;font-size:15px">'+esc(p.theme)+'</div>'
            +(p.why?'<div style="color:var(--ink-2);font-size:13px;margin-top:2px">'+esc(p.why)+'</div>':'')+'</div>';
        }).join('');
        var cadence=(rep.cadence||[]).map(function(c){
          return '<div style="border-top:1px solid var(--hairline-2);padding:8px 0">'
            +'<strong style="color:var(--ink)">'+esc(c.platform)+'</strong> \xB7 '+esc(c.frequency)
            +((c.formats&&c.formats.length)?'<div style="color:var(--ink-3);font-size:13px;margin-top:2px">'+c.formats.map(esc).join(' \xB7 ')+'</div>':'')+'</div>';
        }).join('');
        var angles=(rep.angles_by_persona||[]).map(function(a){
          return '<div style="flex:1;min-width:200px">'+list(a.persona||'Persona',a.angles)+'</div>';
        }).join('');
        var calRows=(rep.starter_calendar||[]).map(function(it){
          var href='/app?goal='+encodeURIComponent(it.goal||it.idea||'')+'&platform='+encodeURIComponent(it.platform||'');
          return '<tr style="border-top:1px solid var(--hairline-2)">'
            +'<td style="padding:8px 10px;color:var(--ink);font-weight:600">'+esc(it.week)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(it.platform)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(it.pillar)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(it.idea)+'</td>'
            +'<td style="padding:8px 10px"><a href="'+encodeURI(href)+'" style="color:var(--bad);font-weight:600;white-space:nowrap">\u2192 Generate</a></td></tr>';
        }).join('');
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +(rep.positioning_summary?'<div style="background:var(--ink);color:#fff;border-radius:12px;padding:14px 16px;margin:0 0 14px"><div style="font-size:12px;text-transform:uppercase;letter-spacing:.05em;opacity:.7">Positioning</div><div style="font-size:15px;margin-top:4px">'+esc(rep.positioning_summary)+'</div></div>':'')
          +(pillars?'<h3 style="margin:0 0 8px;font-size:15px">Content pillars</h3>'+pillars:'')
          +(cadence?'<h3 style="margin:14px 0 4px;font-size:15px">Cadence</h3>'+cadence:'')
          +(angles?'<h3 style="margin:14px 0 8px;font-size:15px">Angles by persona</h3><div style="display:flex;gap:18px;flex-wrap:wrap">'+angles+'</div>':'')
          +(calRows?'<h3 style="margin:16px 0 8px;font-size:15px">Starter calendar</h3>'
            +'<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px">'
            +'<thead><tr style="text-align:left;color:var(--ink-3);font-size:12px;text-transform:uppercase;letter-spacing:.04em">'
            +'<th style="padding:6px 10px">Week</th><th style="padding:6px 10px">Platform</th><th style="padding:6px 10px">Pillar</th><th style="padding:6px 10px">Idea</th><th style="padding:6px 10px"></th></tr></thead>'
            +'<tbody>'+calRows+'</tbody></table></div>'
            +'<p style="font-size:12px;color:var(--ink-3);margin:8px 0 0">Each "\u2192 Generate" opens the Studio with the goal and platform prefilled \u2014 review, then hit Generate.</p>':'')
          +'</div>';
      }
      async function buildStrategy(){
        var notes=(document.getElementById('stratNotes').value||'').trim();
        var btn=document.getElementById('stratBtn'); var note=document.getElementById('stratNote');
        var label=btn.textContent; btn.disabled=true; btn.textContent='Building\u2026'; note.textContent='Building your strategy\u2026 (20-40s)';
        try{
          var r=await fetch('/api/research/strategy',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({notes:notes})});
          var j=await r.json();
          if(!r.ok){ note.textContent=''; alert(j.error||'Could not build the strategy'); return; }
          note.textContent='Strategy grounded in your brand Brain and its ROI winners.';
          document.getElementById('strategyReport').innerHTML=renderStrategy(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; alert('Could not build the strategy'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function buildPersonas(){
        var notes=(document.getElementById('perNotes').value||'').trim();
        var btn=document.getElementById('perBtn'); var note=document.getElementById('perNote');
        var label=btn.textContent; btn.disabled=true; btn.textContent='Building\u2026'; note.textContent='Building personas\u2026 (15-30s)';
        try{
          var r=await fetch('/api/research/personas',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({notes:notes})});
          var j=await r.json();
          if(!r.ok){ note.textContent=''; alert(j.error||'Could not build personas'); return; }
          note.textContent='Personas grounded in your brand Brain.';
          document.getElementById('personasReport').innerHTML=renderPersonas(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; alert('Could not build personas'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function buildBenchmark(){
        var topic=(document.getElementById('bmTopic').value||'').trim();
        var urls=(document.getElementById('bmUrls').value||'').split('\\n').map(function(s){return s.trim();}).filter(Boolean);
        var btn=document.getElementById('bmBtn'); var note=document.getElementById('bmNote');
        if(!topic){ alert('Enter an industry/topic first'); return; }
        var label=btn.textContent; btn.disabled=true; btn.textContent='Benchmarking\u2026'; note.textContent='Benchmarking\u2026 (15-30s)';
        try{
          var r=await fetch('/api/research/benchmark',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({topic:topic,sourceUrls:urls})});
          var j=await r.json();
          if(!r.ok){ note.textContent=''; alert(j.error||'Could not build the benchmark'); return; }
          note.textContent=urls.length?'Your numbers vs sourced industry figures.':'Your numbers vs industry estimates \u2014 add source URLs to ground them.';
          document.getElementById('benchmarkReport').innerHTML=renderBenchmark(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; alert('Could not build the benchmark'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function buildMarket(){
        var topic=(document.getElementById('mktTopic').value||'').trim();
        var urls=(document.getElementById('mktUrls').value||'').split('\\n').map(function(s){return s.trim();}).filter(Boolean);
        var useSearch=document.getElementById('mktSearch').checked;
        var btn=document.getElementById('mktBtn'); var note=document.getElementById('mktNote');
        if(!topic){ alert('Enter a topic first'); return; }
        if(!urls.length&&!useSearch){ alert('Paste at least one source URL, or tick "Search the web instead".'); return; }
        var body=urls.length?{topic:topic,sourceUrls:urls}:{topic:topic,search:true};
        var label=btn.textContent; btn.disabled=true; btn.textContent='Researching\u2026'; note.textContent='Researching\u2026 (20-40s)';
        try{
          var r=await fetch('/api/research/market',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
          var j=await r.json();
          if(!r.ok){
            note.textContent='';
            if(r.status===503&&j.configured===false){ alert("Web search isn't turned on yet \u2014 paste source URLs, or add a search key."); }
            else{ alert(j.error||'Could not build the market report'); }
            return;
          }
          note.textContent='Cited market report \u2014 every figure links to its source.';
          document.getElementById('marketReport').innerHTML=renderMarket(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; alert('Could not build the market report'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function analyze(){
        var urlEl=document.getElementById('compUrl');
        var btn=document.getElementById('compBtn');
        var note=document.getElementById('compNote');
        var url=urlEl.value.trim();
        if(!url){ alert('Paste a competitor URL first'); return; }
        var label=btn.textContent;
        btn.disabled=true; btn.textContent='Reading\u2026'; note.textContent='Reading their site\u2026 (10-20s)';
        try{
          var r=await fetch('/api/research/competitor',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url:url})});
          var j=await r.json();
          if(!r.ok){ note.textContent=''; alert(j.error||'Could not analyze that URL'); return; }
          note.textContent='Grounded teardown from their live site.';
          document.getElementById('compReport').innerHTML=renderReport(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; alert('Could not analyze that URL'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function loadReports(){
        var r=await fetch('/api/research');
        if(!r.ok){ document.getElementById('reportList').innerHTML='<p class="pm-note">Could not load your reports \u2014 refresh to try again.</p>'; return; }
        var d=await r.json(); var reports=d.reports||[];
        document.getElementById('reportList').innerHTML=reports.length? reports.map(function(x){
          var when=new Date(x.created_at).toLocaleDateString();
          var KINDS={market:'Market',personas:'Personas',benchmark:'Benchmark',strategy:'Strategy',competitor:'Competitor'};
          // Prototype-free: an unknown kind must fall back to a label, never resolve to
          // Object.prototype.constructor.
          var label=Object.prototype.hasOwnProperty.call(KINDS,x.kind)?KINDS[x.kind]:'Competitor';
          return '<div class="pm-item">'
            +'<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
            +'<span style="flex:1;min-width:180px"><span class="pill pill-accent">'+esc(label)+'</span> '
            +'<strong>'+esc(x.title)+'</strong>'
            +'<span class="pm-meta"> \xB7 '+esc(when)+'</span></span>'
            +'<button type="button" class="btn btn-sm" data-rep-act="view" data-rep-id="'+esc(x.id)+'">View</button>'
            +'<button type="button" class="btn btn-sm" data-rep-act="share" data-rep-id="'+esc(x.id)+'">Share</button>'
            +'<button type="button" class="btn btn-sm btn-danger" data-rep-act="del" data-rep-id="'+esc(x.id)+'">Delete</button>'
            +'</div>'
            +'<div id="share_'+esc(x.id)+'" class="pm-inset" style="display:none;margin-top:10px"></div>'
            +'</div>';
        }).join('') : '<div class="pm-empty"><strong>No reports yet</strong>Build a market report or analyze a competitor above.</div>';
      }
      // ONE delegated listener for the whole list. See the escaper note at the top:
      // an id inside an inline onclick is decoded twice, which is what kept this page
      // on a weaker escaper until the handlers moved to data-*.
      document.getElementById('reportList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-rep-act]'):null;
        if(!b) return;
        var id=b.dataset.repId;
        if(b.dataset.repAct==='view') viewReport(id);
        else if(b.dataset.repAct==='share') shareReport(id);
        else delReport(id);
        return;
      });
      async function shareReport(id){
        var box=document.getElementById('share_'+id);
        var r=await fetch('/api/research/'+id+'/share',{method:'POST',headers:{'content-type':'application/json'}});
        if(!r.ok){ alert((await r.json()).error||'Could not create a share link'); return; }
        var d=await r.json();
        box.style.display='block';
        // The URL goes into value="" (escaped) and into the anchor's href (encodeURI).
        // It is NOT re-escaped into a JS string for the Copy button \u2014 that button reads
        // it back out of the input next to it, which is a single context.
        box.innerHTML='<div class="pm-meta" style="margin-bottom:7px">Anyone with this link can view this report.</div>'
          +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
          +'<input readonly class="mono shareUrl" value="'+esc(d.url)+'" onclick="this.select()" style="flex:1;min-width:220px;margin:0" />'
          +'<button type="button" class="btn btn-sm" data-share-act="copy" data-rep-id="'+esc(id)+'">Copy</button>'
          +'<a class="btn btn-sm" href="'+encodeURI(d.url)+'" target="_blank" rel="noopener">Open</a>'
          +'<button type="button" class="btn btn-sm btn-danger" data-share-act="revoke" data-rep-id="'+esc(id)+'">Revoke</button>'
          +'</div>';
        var b=box.querySelector('[data-share-act="copy"]');
        if(b) b.addEventListener('click',function(){ copyShare(id); });
        var rv=box.querySelector('[data-share-act="revoke"]');
        if(rv) rv.addEventListener('click',function(){ revokeShare(id); });
      }
      function copyShare(id){
        var box=document.getElementById('share_'+id);
        var inp=box&&box.querySelector('.shareUrl'); if(!inp) return;
        inp.select();
        try{ navigator.clipboard.writeText(inp.value); }catch(e){}
      }
      async function revokeShare(id){
        var r=await fetch('/api/research/'+id+'/share',{method:'DELETE'});
        if(!r.ok){ alert((await r.json()).error||'Could not revoke'); return; }
        var box=document.getElementById('share_'+id); if(box){ box.style.display='none'; box.innerHTML=''; }
      }
      async function viewReport(id){
        var r=await fetch('/api/research/'+id); if(!r.ok){ alert('Could not load report'); return; }
        var d=await r.json();
        if(d.kind==='market'){
          var m=document.getElementById('marketReport');
          m.innerHTML=renderMarket(d.content); m.scrollIntoView({behavior:'smooth'});
        } else if(d.kind==='personas'){
          var pe=document.getElementById('personasReport');
          pe.innerHTML=renderPersonas(d.content); pe.scrollIntoView({behavior:'smooth'});
        } else if(d.kind==='benchmark'){
          var be=document.getElementById('benchmarkReport');
          be.innerHTML=renderBenchmark(d.content); be.scrollIntoView({behavior:'smooth'});
        } else if(d.kind==='strategy'){
          var se=document.getElementById('strategyReport');
          se.innerHTML=renderStrategy(d.content); se.scrollIntoView({behavior:'smooth'});
        } else {
          var cel=document.getElementById('compReport');
          cel.innerHTML=renderReport(d.content); cel.scrollIntoView({behavior:'smooth'});
        }
      }
      async function delReport(id){
        if(!confirm('Delete this report? This cannot be undone.')) return;
        var r=await fetch('/api/research/'+id,{method:'DELETE'});
        if(!r.ok){ alert((await r.json()).error||'Could not delete'); return; }
        await loadReports();
      }
      loadReports();
    ` } })
] }), "Research");
var Campaigns = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Campaigns \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/campaigns" }), children: [
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Campaigns",
      title: "Money, grouped",
      lede: "Group posts into a campaign and watch its budget, goal and ROI in one place \u2014 including any budget change still waiting for sign-off."
    }
  ),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
    /* @__PURE__ */ jsxDEV(Panel, { title: "New campaign", sub: "Group posts into a campaign and track its budget, goal and ROI in one place.", children: /* @__PURE__ */ jsxDEV("form", { onsubmit: "return createCampaign(this)", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:10px", children: [
        /* @__PURE__ */ jsxDEV("div", { style: "flex:2;min-width:200px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Name" }),
          /* @__PURE__ */ jsxDEV("input", { name: "name", required: true, placeholder: "e.g. Ramadan Launch", style: "margin:2px 0" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { style: "flex:2;min-width:180px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Goal" }),
          /* @__PURE__ */ jsxDEV("input", { name: "goal", placeholder: "e.g. awareness, sales", style: "margin:2px 0" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:120px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Budget ($)" }),
          /* @__PURE__ */ jsxDEV("input", { name: "budget", type: "number", min: "0", step: "0.01", placeholder: "0.00", style: "margin:2px 0" })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:10px;margin-top:10px", children: [
        /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:150px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Starts" }),
          /* @__PURE__ */ jsxDEV("input", { name: "starts", type: "date", style: "margin:2px 0" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:150px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Ends" }),
          /* @__PURE__ */ jsxDEV("input", { name: "ends", type: "date", style: "margin:2px 0" })
        ] }),
        /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-solid", id: "createBtn", children: "Create campaign" })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxDEV(Panel, { title: "Your campaigns", children: /* @__PURE__ */ jsxDEV("div", { id: "campList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) }) }),
    /* @__PURE__ */ jsxDEV(Panel, { id: "detailCard", style: "display:none", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", style: "align-items:center", children: [
        /* @__PURE__ */ jsxDEV("h2", { id: "d_name", style: "flex:1;min-width:180px", children: "\u2014" }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm btn-quiet", onclick: "closeDetail()", children: "Close" })
      ] }),
      /* @__PURE__ */ jsxDEV("p", { id: "d_meta", class: "pm-meta", style: "margin:0 0 14px" }),
      /* @__PURE__ */ jsxDEV("div", { id: "d_kpis", class: "pm-stats", style: "margin-bottom:14px" }),
      /* @__PURE__ */ jsxDEV("div", { id: "d_budgetwrap", style: "margin-bottom:16px" }),
      /* @__PURE__ */ jsxDEV("hr", { class: "pm-rule" }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:8px", children: [
        /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:200px", children: [
          /* @__PURE__ */ jsxDEV("label", { children: "Assign a post" }),
          /* @__PURE__ */ jsxDEV("select", { id: "assignSelect", style: "margin:2px 0" })
        ] }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn", onclick: "assignPost()", children: "Assign" })
      ] }),
      /* @__PURE__ */ jsxDEV("h3", { style: "margin:18px 0 6px", children: "Posts in this campaign" }),
      /* @__PURE__ */ jsxDEV("div", { id: "d_posts" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
      .cmp-card{border-top:1px solid var(--hairline-2);padding:16px 0;display:flex;gap:14px;
        justify-content:space-between;align-items:center;flex-wrap:wrap}
      .cmp-card:first-child{border-top:none}
      .cmp-name{font-weight:640;font-size:16px;letter-spacing:-.018em}
      .cmp-sub{font-size:12px;color:var(--ink-3);margin-top:3px}
      .cmp-stats{display:flex;gap:18px;flex-wrap:wrap;align-items:center}
      .cmp-stat small{display:block;font-size:10.5px;color:var(--ink-3);text-transform:uppercase;
        letter-spacing:.075em;font-weight:640}
      .cmp-stat strong{font-size:16px;font-variant-numeric:tabular-nums}
      .cmp-stat strong.loss{color:var(--bad)}
      /* Budget bar. Rounded ends, never a capsule \u2014 the house rule is no circles. */
      .bbar{background:var(--glass-2);border-radius:var(--r-chip);height:10px;overflow:hidden;
        min-width:140px;box-shadow:inset 0 0 0 1px var(--hairline-2)}
      .bbar > i{display:block;height:100%;background:var(--accent);border-radius:var(--r-chip)}
      .bbar > i.over{background:var(--bad)}
      .prow{border-top:1px solid var(--hairline-2);padding:11px 0;display:flex;gap:10px;
        justify-content:space-between;align-items:flex-start}
    ` } }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc(): the shared FULL escaper. Campaign names land in a quoted ATTRIBUTE
      // (the budget bar's title) as well as in text, where '<'-only is not escaping.
      var money=c=>'$'+((Number(c)||0)/100).toFixed(2);
      var toCents=v=>{var n=Number(v);return Number.isFinite(n)?Math.max(0,Math.round(n*100)):0;};
      var toMs=v=>{if(!v)return null;var t=Date.parse(v);return Number.isFinite(t)?t:null;};
      var openId=null;

      async function createCampaign(f){ event.preventDefault();
        var btn=document.getElementById('createBtn'); var label=btn.textContent;
        btn.disabled=true; btn.textContent='Creating\u2026';
        try{
          var fd=new FormData(f);
          var payload={ name:(fd.get('name')||'').trim(), goal:(fd.get('goal')||'')||null,
            budget_cents:toCents(fd.get('budget')), starts_at:toMs(fd.get('starts')), ends_at:toMs(fd.get('ends')) };
          var r=await fetch('/api/campaigns',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
          var jd=await r.json();
          if(!r.ok){ alert(jd.error||'Could not create'); return false; }
          if(jd.budget_pending) alert('Campaign created. The budget you entered needs approval before it takes effect \u2014 it is waiting in the review queue.');
          f.reset(); await loadCampaigns();
        } finally { btn.disabled=false; btn.textContent=label; }
        return false;
      }

      // WHAT THE REQUESTER NEEDS TO KNOW: the number they typed is NOT the number being
      // spent against yet. Without this the campaign simply shows its old budget and the
      // edit looks like it silently failed.
      function pendingBudgetHtml(cp){
        if(cp.budget_status!=='pending_review'||cp.pending_budget_cents==null) return '';
        return '<div style="font-size:12px;color:var(--accent-ink);font-weight:600;margin-top:6px">'
          +esc('\u23F3 '+money(cp.pending_budget_cents)+' awaiting approval \u2014 the budget is still '+money(cp.budget_cents))
          +'</div>';
      }
      function budgetBar(roi){
        var pct=roi.budget_used_pct;
        var w=pct==null?0:Math.min(100,pct);
        var over=pct!=null&&pct>100;
        var lbl=pct==null?'No budget set':(money(roi.spend_cents)+' of '+money(roi.budget_cents)+' ('+pct.toFixed(0)+'%)');
        return '<div class="bbar" title="'+esc(lbl)+'"><i class="'+(over?'over':'')+'" style="width:'+w+'%"></i></div>'
          +'<div class="cmp-sub">'+esc(lbl)+'</div>';
      }

      async function loadCampaigns(){
        var r=await fetch('/api/campaigns'); if(!r.ok){ document.getElementById('campList').innerHTML='<p style="color:var(--accent-ink)">Could not load.</p>'; return; }
        var d=await r.json();
        var list=d.campaigns||[];
        if(!list.length){ document.getElementById('campList').innerHTML='<div class="pm-empty"><strong>No campaigns yet</strong>Create your first one above.</div>'; return; }
        document.getElementById('campList').innerHTML=list.map(function(cp){
          var roi=cp.roi;
          var roiTxt=roi.roi_pct==null?'\u2014':roi.roi_pct.toFixed(0)+'%';
          var roiCls=(roi.profit_cents<0)?' loss':'';
          return '<div class="cmp-card">'
            +'<div style="flex:1;min-width:200px"><div class="cmp-name">'+esc(cp.name)+'</div>'
              +'<div class="cmp-sub">'+(cp.goal?esc(cp.goal)+' \xB7 ':'')+roi.postCount+' post'+(roi.postCount===1?'':'s')+'</div>'
              +pendingBudgetHtml(cp)
              +'<div style="margin-top:8px;max-width:280px">'+budgetBar(roi)+'</div></div>'
            +'<div class="cmp-stats">'
              +'<div class="cmp-stat"><small>Revenue</small><strong>'+money(roi.revenue_cents)+'</strong></div>'
              +'<div class="cmp-stat"><small>Spend</small><strong>'+money(roi.spend_cents)+'</strong></div>'
              +'<div class="cmp-stat"><small>ROI</small><strong class="'+(roiCls.trim())+'">'+roiTxt+'</strong></div>'
              +'<button type="button" class="btn btn-sm" data-cmp-act="open" data-cmp-id="'+esc(cp.id)+'">View</button>'
              +'<button type="button" class="btn btn-sm btn-danger" data-cmp-act="del" data-cmp-id="'+esc(cp.id)+'">Delete</button>'
            +'</div></div>';
        }).join('');
        if(openId) openDetail(openId);
      }
      // data-* + delegation, never an id spliced into an inline handler.
      document.getElementById('campList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-cmp-act]'):null;
        if(!b) return;
        if(b.dataset.cmpAct==='open') openDetail(b.dataset.cmpId); else delCampaign(b.dataset.cmpId);
      });
      document.getElementById('d_posts').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-unassign-id]'):null;
        if(b) unassignPost(b.dataset.unassignId);
      });

      async function delCampaign(id){
        if(!confirm('Delete this campaign? Its posts are kept and simply unassigned.')) return;
        var r=await fetch('/api/campaigns/'+id,{method:'DELETE'});
        if(!r.ok){ alert((await r.json()).error||'Could not delete'); return; }
        if(openId===id) closeDetail();
        await loadCampaigns();
      }

      function closeDetail(){ openId=null; document.getElementById('detailCard').style.display='none'; }

      async function openDetail(id){
        openId=id;
        var r=await fetch('/api/campaigns/'+id);
        if(!r.ok){ closeDetail(); return; }
        var d=await r.json();
        var cp=d.campaign, roi=d.roi;
        document.getElementById('detailCard').style.display='block';
        document.getElementById('d_name').textContent=cp.name;
        var meta=[];
        if(cp.goal) meta.push('Goal: '+cp.goal);
        if(cp.starts_at) meta.push('From '+new Date(cp.starts_at).toLocaleDateString());
        if(cp.ends_at) meta.push('to '+new Date(cp.ends_at).toLocaleDateString());
        document.getElementById('d_meta').textContent=meta.join(' \xB7 ');
        var roiTxt=roi.roi_pct==null?'\u2014':roi.roi_pct.toFixed(1)+'%';
        var roasTxt=roi.roas==null?'\u2014':roi.roas.toFixed(2)+'x';
        document.getElementById('d_kpis').innerHTML=
           '<div class="pm-stat lead"><span class="k">ROI</span><strong class="v">'+roiTxt+'</strong></div>'
          +'<div class="pm-stat"><span class="k">Revenue</span><strong class="v">'+money(roi.revenue_cents)+'</strong></div>'
          +'<div class="pm-stat"><span class="k">Spend</span><strong class="v">'+money(roi.spend_cents)+'</strong></div>'
          +'<div class="pm-stat"><span class="k">Profit</span><strong class="v"'+(roi.profit_cents<0?' style="color:var(--bad)"':'')+'>'+money(roi.profit_cents)+'</strong></div>'
          +'<div class="pm-stat"><span class="k">ROAS</span><strong class="v">'+roasTxt+'</strong></div>'
          +'<div class="pm-stat"><span class="k">Posts</span><strong class="v">'+esc(String(roi.postCount))+'</strong></div>';
        document.getElementById('d_budgetwrap').innerHTML='<label style="font-size:12px">Budget utilization</label>'+budgetBar(roi)+pendingBudgetHtml(cp);
        // posts in campaign
        var posts=d.posts||[];
        // The body used to be chopped at 80 characters with nothing to say it had been
        // \u2014 the same defect as the queue's fade, just silent. Full body, collapsed, with
        // the shared disclosure under it.
        document.getElementById('d_posts').innerHTML=posts.length?posts.map(function(p){
          return '<div class="prow"><div style="flex:1;min-width:180px">'
            +'<span class="pill">'+esc(p.platform)+'</span>'
            +'<div class="pm-clamp" style="margin-top:6px">'
              +'<div class="pm-clamp-body" data-clamp-body id="cpb_'+esc(p.id)+'">'+esc(p.body||'')+'</div>'
              +clampToggle('cpb_'+p.id)
            +'</div></div>'
            +'<button type="button" class="btn btn-sm" data-unassign-id="'+esc(p.id)+'">Remove</button></div>';
        }).join(''):'<div class="pm-empty"><strong>No posts yet</strong>Assign one above.</div>';
        clampSync(document.getElementById('d_posts'));
        // unassigned posts for the dropdown
        var pr=await fetch('/api/studio/posts'); var all=(pr.ok?(await pr.json()).posts:[])||[];
        var free=all.filter(function(p){ return p.campaign_id==null; });
        var sel=document.getElementById('assignSelect');
        sel.innerHTML=free.length?free.map(function(p){
          return '<option value="'+esc(p.id)+'">['+esc(p.platform)+'] '+esc((p.body||'').slice(0,60))+'</option>';
        }).join(''):'<option value="">No unassigned posts</option>';
        document.getElementById('detailCard').scrollIntoView({behavior:'smooth'});
      }

      async function assignPost(){
        if(!openId) return;
        var postId=document.getElementById('assignSelect').value;
        if(!postId){ alert('No post to assign.'); return; }
        var r=await fetch('/api/campaigns/'+openId+'/assign',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({postId:postId})});
        if(!r.ok){ alert((await r.json()).error||'Could not assign'); return; }
        await loadCampaigns();
      }
      async function unassignPost(postId){
        if(!openId) return;
        var r=await fetch('/api/campaigns/'+openId+'/unassign',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({postId:postId})});
        if(!r.ok){ alert((await r.json()).error||'Could not remove'); return; }
        await loadCampaigns();
      }
      loadCampaigns();
    ` } })
] }), "Campaigns");
var Queue = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Review queue \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/queue" }), children: [
  /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
      /* THE FLAGSHIP: a review inbox a professional lives in. One decision per row.
         The post body is the hero \u2014 it gets the reading size and the room; the metadata
         that helps you decide sits in one quiet line above it, and the verdict lands
         last, where the eye finishes. A hairline separates rows; a whisper of hover tells
         you which one you are on. */
      .q-row{padding:20px 4px 22px;border-top:1px solid var(--hairline-2);
        margin:0 -4px;border-radius:var(--r-inner);
        transition:background var(--dur-fast) var(--ease)}
      .q-row:first-child{border-top:0}
      .q-row:hover{background:var(--hover-bg)}
      .q-meta{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:11px}
      .q-meta .who{margin-left:auto;font-family:var(--font-mono);font-variant-numeric:tabular-nums;
        font-size:11.5px;color:var(--ink-3);letter-spacing:0}
      /* The body reads like something you are meant to READ before you judge it \u2014 a notch
         larger than the base clamp, with the disclosure button as a real affordance. See
         CSS_DISCLOSURE in src/ui/design.tsx. */
      .q-row .pm-clamp-body{font-size:15.5px;line-height:1.58;color:var(--ink)}
      .q-verdict{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:14px}
      .q-verdict input{flex:1;min-width:190px;margin:0}
      /* Approve is the one primary action of a row, so it carries the accent \u2014 the
         reviewer's eye goes straight to the thing to click. Class stays "qDecide" (a test
         pins it verbatim); the look is applied here by the data-decision attribute so the
         accent lands only on approve, never on the danger Reject beside it. */
      .q-verdict .qDecide[data-decision="approved"],
      .q-verdict .bDecide[data-decision="approved"]{
        background:var(--accent);color:var(--accent-on);
        box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 1px 2px rgba(0,0,0,.12)}
      .q-verdict .qDecide[data-decision="approved"]:hover:not([disabled]),
      .q-verdict .bDecide[data-decision="approved"]:hover:not([disabled]){
        background:var(--accent-hover);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 4px 14px -4px var(--accent-wash)}
      /* A budget request is money, not a post \u2014 same inbox, its own reading. The struck
         old figure and the accent new figure read the DIRECTION of the change without
         arithmetic, and a left rule marks the row as a different KIND of thing. */
      .q-budget{padding-left:15px;box-shadow:inset 3px 0 0 var(--accent-wash)}
      .q-money{display:flex;align-items:baseline;gap:11px;margin:10px 0;
        font-family:var(--font-mono);font-variant-numeric:tabular-nums}
      .q-money .was{font-size:15px;color:var(--ink-3);text-decoration:line-through}
      .q-money .arw{color:var(--ink-3);font-size:15px}
      .q-money .now{font-size:26px;font-weight:680;color:var(--accent-ink);letter-spacing:-.025em}
      .st-cmt{border-left:2px solid var(--hairline);padding:3px 0 3px 11px;margin:7px 0}
      .st-cmt.decision{border-left-color:var(--accent)}
    ` } }),
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Review queue",
      title: "What is waiting on you",
      lede: "Longest-waiting first \u2014 whatever is holding someone up sits at the top. Posts and money, in one inbox."
    }
  ),
  /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
    /* @__PURE__ */ jsxDEV(
      Panel,
      {
        title: "Waiting for review",
        sub: "Nothing here is live yet. Approve it and it moves on; reject it and the writer gets your note.",
        actions: /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV("span", { id: "qCount", class: "pill pill-accent", style: "display:none" }),
          /* @__PURE__ */ jsxDEV("select", { id: "qBrand", onchange: "loadQueue()", style: "width:auto;margin:0", "aria-label": "Filter by brand", children: /* @__PURE__ */ jsxDEV("option", { value: "", children: "all brands" }) })
        ] }),
        children: [
          /* @__PURE__ */ jsxDEV("div", { id: "queueList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) }),
          /* @__PURE__ */ jsxDEV("p", { id: "qReadOnly", class: "pm-note", style: "display:none", children: "You have read-only access \u2014 an approver decides on these." })
        ]
      }
    ),
    /* @__PURE__ */ jsxDEV(
      Panel,
      {
        id: "budgetCard",
        style: "display:none",
        title: "Budget approvals",
        sub: "Campaign budgets waiting for sign-off. The new amount is not being spent against until it is approved.",
        actions: /* @__PURE__ */ jsxDEV("span", { id: "bCount", class: "pm-meta" }),
        children: /* @__PURE__ */ jsxDEV("div", { id: "budgetList" })
      }
    )
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc(): the shared FULL escaper from src/ui/design.tsx. Every id here travels
      // in a data-* attribute, never an inline handler \u2014 that is what makes it safe.
      var __canReview=false;
      var __canEdit=false;
      // Prototype-free (see the studio's map): an unknown brand id must resolve to
      // nothing, not to Object.prototype.constructor.
      var __brands=Object.create(null);
      var __threads=Object.create(null);
      var __threadOpen=Object.create(null);
      var __items=[];
      // The empty state is a real statement ("nothing is waiting"), so it must not
      // be shown before the first fetch has actually answered.
      var __loaded=false;
      // Humanised wait, coarse on purpose: the useful signal is "hours" vs "days",
      // not the exact minute.
      function waitingLabel(ms){
        var mins=Math.floor((Number(ms)||0)/60000);
        if(mins<1) return 'waiting under a minute';
        if(mins<60) return 'waiting '+mins+'m';
        var hrs=Math.floor(mins/60);
        if(hrs<24) return 'waiting '+hrs+'h';
        return 'waiting '+Math.floor(hrs/24)+'d';
      }
      function brandName(id){ return __brands[id]||'this brand'; }
      // WHO PUT THIS HERE. Cron/recurring posts land in pending_review with
      // submitted_by NULL \u2014 nobody submitted them, the system did \u2014 and the API
      // correctly returns submitted_by_email: null for them. Rendering that as a
      // blank ("Submitted by  \xB7 waiting 3h") reads like missing data; claiming
      // "someone on your team" is worse, because it is false and it sends a reviewer
      // looking for a person who does not exist. Say what actually happened.
      function submitterLabel(it){
        if(it.submitted_by_email) return 'Submitted by '+it.submitted_by_email;
        return 'Generated automatically';
      }
      // --- Multi-step approval progress --------------------------------------
      // The SERVER decides all of this (/api/studio/queue returns approvals,
      // can_approve and approve_blocked_reason, computed by the same pure policy module
      // the decision funnel uses). Nothing here is a control \u2014 a disabled button is a
      // courtesy, and the API 403s regardless of what this page draws.
      function blockedTitle(reason){
        if(reason==='self_approval') return 'You submitted this post \u2014 someone else must approve it';
        if(reason==='already_approved') return 'You have already approved this \u2014 it needs a different approver';
        return 'You cannot approve this post';
      }
      // The disabled attribute + its explanation, as one attribute string. A function
      // because it lands INSIDE a tag, where esc() on the title is the only thing
      // between a policy reason and an attribute-escape break.
      function blockAttr(it){
        if(it.can_approve!==false) return '';
        return ' disabled title="'+esc(blockedTitle(it.approve_blocked_reason))+'"';
      }
      function approvalHtml(it){
        var a=it.approvals;
        // A single-approval account is the default and says nothing extra: this line
        // would just be "0 of 1" noise on every row in the product.
        if(!a||!(a.need>1)) return '';
        var who=(a.approvers||[]).length
          ? ' \xB7 signed off by '+(a.approvers||[]).map(function(e){ return esc(e); }).join(', ')
          : '';
        var need=a.remaining>0 ? ' \xB7 needs '+a.remaining+' more' : ' \xB7 ready';
        // The signal in FORM, not just words: one pip per required sign-off, filled gold
        // as they land. The mono text stays for greyscale and for a screen reader.
        var pips='';
        for(var i=0;i<a.need;i++){ pips+='<span class="pm-pip'+(i<a.have?' on':'')+'"></span>'; }
        return '<div class="pm-prog"><span class="pm-pips">'+pips+'</span>'
          +'<span class="pm-prog-txt">'+esc(a.have+' of '+a.need+' approvals')+esc(need)
          +'<span class="who">'+who+'</span></span></div>';
      }
      var __meEmail='';
      var __isAdmin=false;
      async function loadRole(){
        try{
          const r=await fetch('/api/account'); if(!r.ok) return;
          const a=await r.json();
          __canReview=['approver','admin','owner'].indexOf(a.role)>=0;
          __isAdmin=['admin','owner'].indexOf(a.role)>=0;
          // editor+ may comment \u2014 a writer must be able to answer feedback on their
          // own work. Viewers stay read-only, exactly as the API enforces.
          __canEdit=['editor','approver','admin','owner'].indexOf(a.role)>=0;
          __meEmail=a.email||'';
          document.getElementById('qReadOnly').style.display=__canReview?'none':'block';
          renderQueue();
          renderBudgets();
        }catch(e){}
      }
      async function loadBrandList(){
        try{
          const r=await fetch('/api/brand/list'); if(!r.ok) return;
          const {brands}=await r.json();
          (brands||[]).forEach(function(b){ __brands[b.id]=b.name; });
          document.getElementById('qBrand').innerHTML='<option value="">all brands</option>'
            +(brands||[]).map(function(b){ return '<option value="'+esc(b.id)+'">'+esc(b.name)+'</option>'; }).join('');
          renderQueue();
        }catch(e){}
      }
      async function loadQueue(){
        try{
          var brandId=document.getElementById('qBrand').value;
          var url='/api/studio/queue'+(brandId?('?brandId='+encodeURIComponent(brandId)):'');
          const r=await fetch(url); if(!r.ok) return;
          const d=await r.json();
          __items=d.items||[];
          // An older server that does not send a budgets array must render an empty
          // money section, never a crash \u2014 the || [] is what makes this page survive a
          // rollback of the API. (No backticks in here: this whole script is a JS
          // template literal, and one would end it.)
          __budgets=d.budgets||[];
          __loaded=true;
          renderQueue();
          renderBudgets();
        }catch(e){}
      }
      // --- Budget approvals ---------------------------------------------------
      // Same rules as the post rows above: every value esc()'d (campaign names and
      // submitter emails are user-controlled and land in text AND quoted-attribute
      // positions), and the verdict buttons use data-* + delegation rather than an id
      // inside an inline onclick, which would be decoded twice.
      var __budgets=[];
      // Cents \u2192 money, formatted CLIENT-side so the page never has to trust a
      // pre-formatted string from the API. Integer cents in, "$1,234.56" out.
      function bmoney(c){
        var n=Number(c);
        if(!isFinite(n)) n=0;
        return '$'+(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
      }
      function budgetApprovalHtml(b){
        var a=b.approvals;
        if(!a||!(a.need>1)) return '';
        var who=(a.approvers||[]).length
          ? ' \xB7 signed off by '+(a.approvers||[]).map(function(e){ return esc(e); }).join(', ')
          : '';
        var need=a.remaining>0?(' \xB7 needs '+a.remaining+' more'):' \xB7 ready';
        var pips='';
        for(var i=0;i<a.need;i++){ pips+='<span class="pm-pip'+(i<a.have?' on':'')+'"></span>'; }
        return '<div class="pm-prog"><span class="pm-pips">'+pips+'</span>'
          +'<span class="pm-prog-txt">'+esc(a.have+' of '+a.need+' approvals')+esc(need)
          +'<span class="who">'+who+'</span></span></div>';
      }
      function renderBudgets(){
        var card=document.getElementById('budgetCard');
        card.style.display=__budgets.length?'block':'none';
        document.getElementById('bCount').textContent=__budgets.length?(__budgets.length+' waiting'):'';
        document.getElementById('budgetList').innerHTML=__budgets.map(function(b){
          // BOTH NUMBERS, ALWAYS. "approve $50,000" is not a decision anybody should
          // make without seeing what it replaces. The old figure is struck through so
          // the DIRECTION of the change reads without doing arithmetic.
          var from=bmoney(b.budget_cents), to=bmoney(b.pending_budget_cents);
          var who=b.submitted_by_email?('Requested by '+b.submitted_by_email):'Requested automatically';
          return '<div class="q-row q-budget">'
            +'<div class="q-meta"><span class="pill pill-accent">budget</span>'
              +'<strong>'+esc(b.name)+'</strong>'
              +'<span class="who">'+esc(waitingLabel(b.waiting_ms))+'</span></div>'
            +'<div class="q-money"><span class="was">'+esc(from)+'</span>'
              +'<span class="arw">\u2192</span><span class="now">'+esc(to)+'</span></div>'
            +'<div class="pm-meta">'+esc(who)+'</div>'
            +budgetApprovalHtml(b)
            +(__canReview
              ? '<div class="q-verdict">'
                +'<input class="bnote" data-campaign-id="'+esc(b.id)+'" placeholder="note (optional) \u2014 the requester will be notified with this note">'
                +'<button type="button" class="bDecide" data-campaign-id="'+esc(b.id)+'" data-decision="approved"'+budgetBlockAttr(b)+'>Approve budget</button>'
                +'<button type="button" class="btn-danger bDecide" data-campaign-id="'+esc(b.id)+'" data-decision="rejected">Reject</button>'
                +'</div>'
              : '')
            +'</div>';
        }).join('');
      }
      function budgetBlockAttr(b){
        if(b.can_approve!==false) return '';
        var r=b.approve_blocked_reason;
        var t=r==='self_approval'?'You requested this budget \u2014 someone else must approve it'
          :(r==='already_approved'?'You have already approved this \u2014 it needs a different approver'
          :'You cannot approve this budget');
        return ' disabled title="'+esc(t)+'"';
      }
      document.getElementById('budgetList').addEventListener('click',function(ev){
        var t=ev.target; if(!t||!t.closest) return;
        var dec=t.closest('.bDecide');
        if(!dec||!dec.dataset.campaignId||dec.disabled) return;
        // The note is read from the SAME ROW via the DOM, never by building a selector
        // out of an id \u2014 an id in a selector string is one more place a value has to be
        // escaped correctly, and the element is right here.
        var row=dec.parentElement?dec.parentElement.querySelector('.bnote'):null;
        decideBudget(dec.dataset.campaignId,dec.dataset.decision,row);
      });
      async function decideBudget(id,decision,noteEl){
        var note=noteEl?(noteEl.value||'').trim():'';
        var payload={decision:decision};
        if(note) payload.note=note;
        const r=await fetch('/api/campaigns/'+encodeURIComponent(id)+'/budget-review',
          {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok){ alert((await r.json().catch(function(){return {};})).error||'error'); await loadQueue(); return; }
        var out=await r.json().catch(function(){return {};});
        // A PARTIAL approval leaves the money exactly where it was, so without saying so
        // the click looks like it did nothing.
        if(out&&out.approval&&out.changed===false&&out.approval.remaining>0){
          alert('Approval recorded \u2014 '+out.approval.have+' of '+out.approval.need
            +'. This budget still needs '+out.approval.remaining+' more before it takes effect.');
        }
        await loadQueue();
      }
      function renderQueue(){
        var qc=document.getElementById('qCount');
        qc.textContent=__items.length?(__items.length+' waiting on you'):'';
        qc.style.display=__items.length?'inline-flex':'none';
        document.getElementById('queueList').innerHTML=__items.map(function(it){
          return '<div class="q-row">'
            +'<div class="q-meta"><span class="pill">'+esc(it.platform)+'</span>'
              +'<span class="muted">'+esc(brandName(it.brand_id))+'</span>'
              +'<span class="who">'+esc(waitingLabel(it.waiting_ms))+'</span></div>'
            // THE BODY, READABLE. It stays collapsed by default \u2014 the queue's whole
            // value is scanning many items at once \u2014 but the clip is now an
            // affordance, not a wall: clampToggle() emits a real <button> carrying
            // aria-expanded and aria-controls, and the one document-level listener in
            // the design module grows the body in place. The id is the SAME one on
            // both elements, so the control and the region it controls agree.
            +'<div class="pm-clamp">'
              +'<div class="pm-clamp-body" data-clamp-body id="qb_'+esc(it.id)+'">'+esc(it.body)+'</div>'
              +clampToggle('qb_'+it.id)
            +'</div>'
            +'<div class="pm-meta" style="margin-top:9px">'+esc(submitterLabel(it))+'</div>'
            // The note placeholder below used to claim the note was delivered to the
            // submitter when no notification system existed and nothing was sent
            // anywhere. It genuinely is delivered now, so the copy states what actually
            // happens \u2014 and it holds for approvals too, not just rejections.
            // MULTI-STEP APPROVAL: how far this post has got, and who has already put
            // their name to it. Rendered for every reader, not just approvers \u2014 "this
            // is one signature short" is exactly what a writer wants to know too.
            +approvalHtml(it)
            // The verdict buttons use data-* + delegation, never an id interpolated
            // into an inline handler: an escaped value inside onclick is decoded TWICE
            // (HTML parser, then JS parser), which is how an escaper that looks right
            // stops being one. Approve is disabled when the server says this user
            // cannot cast \u2014 a courtesy only; the API 403s either way.
            +(__canReview
              ? '<div class="q-verdict">'
                +'<input id="qnote_'+esc(it.id)+'" placeholder="note (optional) \u2014 the submitter will be notified with this note">'
                +'<button type="button" class="qDecide" data-post-id="'+esc(it.id)+'" data-decision="approved"'+blockAttr(it)+'>Approve</button>'
                +'<button type="button" class="btn-danger qDecide" data-post-id="'+esc(it.id)+'" data-decision="rejected">Reject</button>'
                +'</div>'
              : '')
            // Review rounds: the conversation that produced (or is producing) the
            // decision, right where the decision gets made.
            +'<div style="margin-top:8px">'
              +'<button type="button" class="btn btn-sm btn-quiet cmtToggle" data-post-id="'+esc(it.id)+'">Comments</button>'
              +'<div id="cmt_'+esc(it.id)+'" style="'+(__threadOpen[it.id]?'':'display:none')+'">'
              +(__threadOpen[it.id]?threadHtml(it.id):'')+'</div>'
            +'</div>'
            +'</div>';
        }).join('') || (__loaded
          ? '<div class="pm-empty"><strong>Nothing waiting for review</strong>You are all caught up.</div>'
          // NOT the empty state. "You are all caught up" is a claim about the server's
          // answer, and before the first fetch lands there is no answer to report \u2014 so
          // the placeholder that reserved the layout goes back in its place.
          : skelHtml(3));
        // Hide the disclosure on rows that never overflowed. Same task as the write
        // above, so this lands before paint and nothing flickers.
        clampSync(document.getElementById('queueList'));
      }
      // --- Review rounds (comment thread) ------------------------------------
      // Same shape as the studio's, and the same rules: lazy load on first open,
      // decisions rendered distinctly from remarks, esc() on every value, and
      // data-* + delegation instead of ids inside inline handlers.
      function relTime(ms){
        var diff=Date.now()-(Number(ms)||0);
        if(diff<60000) return 'just now';
        var mins=Math.floor(diff/60000); if(mins<60) return mins+'m ago';
        var hrs=Math.floor(mins/60); if(hrs<24) return hrs+'h ago';
        return Math.floor(hrs/24)+'d ago';
      }
      function threadHtml(postId){
        var rows=__threads[postId];
        // Same placeholder shape as every other list on the product, so 'still
        // loading' looks like one thing wherever the reader meets it.
        if(!rows) return skelHtml(2);
        var body=rows.map(function(c){
          var decision=(c.kind==='decision');
          var who=c.author_email?esc(c.author_email):'the system';
          var mine=(!!c.author_email&&c.author_email===__meEmail);
          return '<div class="st-cmt'+(decision?' decision':'')+'">'
            +'<div class="pm-meta">'
              +(decision?'<b style="color:var(--accent-ink)">decision</b> \xB7 ':'')
              +who+' \xB7 '+esc(relTime(c.created_at))
              +((mine||__isAdmin)?' \xB7 <button type="button" class="btn btn-sm btn-quiet cmtDel" data-comment-id="'+esc(c.id)+'" data-post-id="'+esc(c.post_id)+'" style="color:var(--bad);padding:0 2px">delete</button>':'')
            +'</div>'
            +'<div style="white-space:pre-wrap;margin-top:3px;font-size:14px">'+esc(c.body)+'</div>'
            +'</div>';
        }).join('') || '<div class="pm-note">No comments yet \u2014 ask for what you need changed.</div>';
        return body+(__canEdit
          ? '<div style="display:flex;gap:6px;margin-top:8px">'
            +'<input class="cmtInput" data-post-id="'+esc(postId)+'" placeholder="Add a comment\u2026" style="flex:1;margin:0">'
            +'<button type="button" class="btn btn-sm cmtSend" data-post-id="'+esc(postId)+'">Comment</button>'
            +'</div>'
          : '');
      }
      function paintThread(postId){
        var box=document.getElementById('cmt_'+postId);
        if(box) box.innerHTML=threadHtml(postId);
      }
      async function loadThread(postId){
        try{
          const r=await fetch('/api/studio/posts/'+encodeURIComponent(postId)+'/comments');
          if(!r.ok) return;
          const {comments}=await r.json();
          __threads[postId]=comments||[];
        }catch(e){ __threads[postId]=[]; }
        paintThread(postId);
      }
      async function sendComment(postId,input){
        var body=(input.value||'').trim();
        if(!body) return;
        input.disabled=true;
        try{
          const r=await fetch('/api/studio/posts/'+encodeURIComponent(postId)+'/comments',
            {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({body:body})});
          if(!r.ok){alert((await r.json().catch(function(){return {};})).error||'error');return;}
          input.value='';
          await loadThread(postId);
        } finally { input.disabled=false; }
      }
      async function removeComment(commentId,postId){
        if(!confirm('Delete this comment?')) return;
        const r=await fetch('/api/studio/comments/'+encodeURIComponent(commentId),{method:'DELETE'});
        if(!r.ok){alert((await r.json().catch(function(){return {};})).error||'error');return;}
        await loadThread(postId);
      }
      document.getElementById('queueList').addEventListener('click',function(ev){
        var t=ev.target; if(!t||!t.closest) return;
        var dec=t.closest('.qDecide');
        if(dec&&dec.dataset.postId&&!dec.disabled){ decide(dec.dataset.postId,dec.dataset.decision); return; }
        var toggle=t.closest('.cmtToggle');
        if(toggle&&toggle.dataset.postId){
          var pid=toggle.dataset.postId;
          __threadOpen[pid]=!__threadOpen[pid];
          var box=document.getElementById('cmt_'+pid);
          if(box) box.style.display=__threadOpen[pid]?'block':'none';
          if(__threadOpen[pid]&&!__threads[pid]){ paintThread(pid); loadThread(pid); }
          return;
        }
        var send=t.closest('.cmtSend');
        if(send&&send.dataset.postId){
          var box2=document.getElementById('cmt_'+send.dataset.postId);
          var input=box2?box2.querySelector('.cmtInput'):null;
          if(input) sendComment(send.dataset.postId,input);
          return;
        }
        var del=t.closest('.cmtDel');
        if(del&&del.dataset.commentId) removeComment(del.dataset.commentId,del.dataset.postId||'');
      });
      document.getElementById('queueList').addEventListener('keydown',function(ev){
        if(ev.key!=='Enter') return;
        var t=ev.target; if(!t||!t.classList||!t.classList.contains('cmtInput')) return;
        ev.preventDefault();
        if(t.dataset.postId) sendComment(t.dataset.postId,t);
      });
      async function decide(id,decision){
        var noteEl=document.getElementById('qnote_'+id);
        var note=noteEl?(noteEl.value||'').trim():'';
        var payload={decision:decision};
        if(note) payload.note=note;
        const r=await fetch('/api/studio/posts/'+encodeURIComponent(id)+'/review',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok){ alert((await r.json().catch(function(){return {};})).error||'error'); return; }
        // A PARTIAL approval leaves the post exactly where it was, so without saying so
        // the click looks like it did nothing. The server's own sentence is used rather
        // than one composed here, so the page cannot describe the state differently.
        var out=await r.json().catch(function(){return {};});
        if(out&&out.approval&&out.changed===false&&out.approval.remaining>0){
          alert('Approval recorded \u2014 '+out.approval.have+' of '+out.approval.need
            +'. This post still needs '+out.approval.remaining+' more before it can go out.');
        }
        // The decision just wrote an entry into this post's thread; the cached copy
        // is stale. The post normally leaves the queue on decision, but not always
        // (an approve\u2192reject correction keeps it visible), so drop the cache rather
        // than rely on it disappearing.
        delete __threads[id];
        await loadQueue();
      }
      loadRole(); loadBrandList(); loadQueue();
    ` } })
] }), "Queue");
var Notifications = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Notifications \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, {}), children: [
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Notifications",
      title: "What's happened",
      lede: "Decisions on your posts, and anything waiting on you. These are yours alone \u2014 nobody else sees them."
    }
  ),
  /* @__PURE__ */ jsxDEV(
    Panel,
    {
      title: "Your notifications",
      sub: "Newest first. Every one links straight to the thing it is about.",
      actions: /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("span", { id: "nCount", class: "pm-meta" }),
        /* @__PURE__ */ jsxDEV("label", { class: "pm-row", style: "gap:7px;font-size:13px;color:var(--ink)", children: [
          /* @__PURE__ */ jsxDEV("input", { type: "checkbox", id: "nUnreadOnly", onchange: "loadNotifs()" }),
          "Unread only"
        ] }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", class: "btn btn-sm", onclick: "markAll()", children: "Mark all read" })
      ] }),
      children: /* @__PURE__ */ jsxDEV("div", { id: "notifList", children: /* @__PURE__ */ jsxDEV(Skeleton, { rows: 3 }) })
    }
  ),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc(): the shared FULL escaper \u2014 the whole defence for these client-drawn rows.
      var __notifs=[];
      // The empty state is a real statement ("nothing here"), so it must not be shown
      // before the first fetch has actually answered.
      var __nLoaded=false;
      function whenLabel(ms){
        try{ return new Date(Number(ms)).toLocaleString(undefined,{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}); }
        catch(e){ return ''; }
      }
      // Where a notification points. A post decision deep-links to the post itself;
      // a submission points at the queue, which is where it gets actioned.
      function linkFor(n){
        if(n.entity_type!=='post'||!n.entity_id) return '/app';
        return n.kind==='post.submitted' ? '/queue' : '/app#post-'+encodeURIComponent(n.entity_id);
      }
      async function loadNotifs(){
        try{
          var unread=document.getElementById('nUnreadOnly').checked;
          const r=await fetch('/api/notifications'+(unread?'?unreadOnly=1':'')); if(!r.ok) return;
          const j=await r.json();
          __notifs=j.notifications||[];
          __nLoaded=true;
          render();
        }catch(e){}
      }
      function render(){
        var unread=__notifs.filter(function(n){ return !n.read_at; }).length;
        document.getElementById('nCount').textContent=unread?('\xB7 '+unread+' unread'):'';
        document.getElementById('notifList').innerHTML=__notifs.map(function(n){
          // esc() on EVERY interpolated value, including the ones going into href="\u2026"
          // and the onclick id \u2014 a bare quote, not a tag, is what breaks an attribute.
          return '<div class="pm-item" style="'+(n.read_at?'opacity:.58':'')+'">'
            +'<div class="pm-meta">'+esc(whenLabel(n.created_at))+' \xB7 '+esc(n.kind)+'</div>'
            +'<div style="font-weight:600;margin:5px 0 2px">'
              +(n.read_at?'':'<span class="pill pill-accent" style="margin-right:7px">new</span>')
              +esc(n.title)+'</div>'
            +(n.body?'<div class="muted" style="white-space:pre-wrap;margin:0 0 8px;font-size:14px">'+esc(n.body)+'</div>':'')
            +'<a class="btn btn-sm" href="'+esc(linkFor(n))+'">View \u2192</a>'
            +(n.read_at?'':' <button type="button" class="btn btn-sm btn-quiet nmark" data-id="'+esc(n.id)+'">Mark read</button>')
            +'</div>';
        }).join('') || (__nLoaded
          ? '<div class="pm-empty"><strong>Nothing yet</strong>Decisions on your posts will show up here.</div>'
          // Still loading is not the same statement as "nothing yet", and the gate is
          // the only thing that can tell them apart.
          : skelHtml(3));
      }
      // Delegated, NOT an inline onclick with the id spliced into it. An inline
      // handler would put the id through TWO decoders \u2014 the HTML attribute parser
      // runs before the JS parser, so an esc()'d quote (&#39;) would be decoded back
      // into a real quote and break out of the JS string literal. A data-* attribute
      // is a single context, and dataset hands the value back already decoded.
      document.getElementById('notifList').addEventListener('click',function(ev){
        var btn=ev.target.closest?ev.target.closest('.nmark'):null;
        if(btn&&btn.dataset.id) markOne(btn.dataset.id);
      });
      async function markOne(id){
        await fetch('/api/notifications/read',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ids:[id]})});
        await loadNotifs();
      }
      async function markAll(){
        await fetch('/api/notifications/read',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({all:true})});
        await loadNotifs();
      }
      loadNotifs();
    ` } })
] }), "Notifications");
var Audit = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV(Layout, { title: "Audit trail \u2014 PUSH Marketing System", chrome: /* @__PURE__ */ jsxDEV(TopNav, { current: "/audit" }), children: [
  /* @__PURE__ */ jsxDEV(
    PageHead,
    {
      eyebrow: "Audit trail",
      title: "Who did what",
      lede: "Every change to this account, newest first. Admins and owners only \u2014 the API refuses everyone else."
    }
  ),
  /* @__PURE__ */ jsxDEV("div", { id: "auditDenied", class: "pm-panel", style: "display:none", children: [
    /* @__PURE__ */ jsxDEV("h2", { children: "Admins only" }),
    /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "The trail names who did what across the whole account, so it is limited to admins and owners." })
  ] }),
  /* @__PURE__ */ jsxDEV("div", { id: "auditBody", class: "pm-panel", style: "display:none", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "pm-row", style: "align-items:flex-end;gap:10px;margin-bottom:14px", children: [
      /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:170px", children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Action" }),
        /* @__PURE__ */ jsxDEV("input", { id: "fltAction", placeholder: "e.g. post.approved", oninput: "queueTrail()", style: "margin:0" })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Entity" }),
        /* @__PURE__ */ jsxDEV("select", { id: "fltEntityType", onchange: "loadTrail()", style: "width:auto;margin:0", children: [
          /* @__PURE__ */ jsxDEV("option", { value: "", children: "all entities" }),
          /* @__PURE__ */ jsxDEV("option", { value: "post", children: "post" }),
          /* @__PURE__ */ jsxDEV("option", { value: "brand", children: "brand" }),
          /* @__PURE__ */ jsxDEV("option", { value: "member", children: "member" }),
          /* @__PURE__ */ jsxDEV("option", { value: "account", children: "account" }),
          /* @__PURE__ */ jsxDEV("option", { value: "connection", children: "connection" }),
          /* @__PURE__ */ jsxDEV("option", { value: "billing", children: "billing" })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Actor" }),
        /* @__PURE__ */ jsxDEV("select", { id: "fltActor", onchange: "loadTrail()", style: "width:auto;margin:0", children: [
          /* @__PURE__ */ jsxDEV("option", { value: "", children: "anyone" }),
          /* @__PURE__ */ jsxDEV("option", { value: "human", children: "people" }),
          /* @__PURE__ */ jsxDEV("option", { value: "system", children: "system" })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("label", { children: "Since" }),
        /* @__PURE__ */ jsxDEV("select", { id: "fltSince", onchange: "loadTrail()", style: "width:auto;margin:0", children: [
          /* @__PURE__ */ jsxDEV("option", { value: "0", children: "any time" }),
          /* @__PURE__ */ jsxDEV("option", { value: "1", children: "last 24 hours" }),
          /* @__PURE__ */ jsxDEV("option", { value: "7", children: "last 7 days" }),
          /* @__PURE__ */ jsxDEV("option", { value: "30", children: "last 30 days" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "pm-scroll", children: /* @__PURE__ */ jsxDEV("table", { class: "pm-tbl atbl", children: [
      /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
        /* @__PURE__ */ jsxDEV("th", { children: "When" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Who" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Action" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Entity" }),
        /* @__PURE__ */ jsxDEV("th", { children: "Summary" })
      ] }) }),
      /* @__PURE__ */ jsxDEV("tbody", { id: "auditRows", children: /* @__PURE__ */ jsxDEV(SkeletonRows, { cols: 5, rows: 4 }) })
    ] }) }),
    /* @__PURE__ */ jsxDEV("p", { class: "pm-note", children: "Showing the most recent 200 entries that match these filters." })
  ] }),
  /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: `
      table.atbl td:first-child,table.atbl td:nth-child(3){font-family:var(--font-mono);font-size:12.5px}
      .sysbadge{display:inline-block;background:var(--glass-2);color:var(--ink-2);
        border-radius:var(--r-chip);font-size:11px;padding:2px 8px;font-weight:620;
        font-family:var(--font-mono);box-shadow:inset 0 0 0 1px var(--hairline-2)}
    ` } }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: `
      // esc(): the shared FULL escaper. Summaries and actions are user-influenced.
      var __isAdmin=false;
      function whenLabel(ms){
        try{ return new Date(Number(ms)).toLocaleString(undefined,{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}); }
        catch(e){ return ''; }
      }
      // A cron/automated entry has no actor_user_id. Say "system" rather than
      // leaving the column blank, which would read as missing data.
      function actorCell(e){
        if(!e.actor_user_id) return '<span class="sysbadge">system</span>';
        return esc(e.actor_email||'unknown')+' <span style="color:var(--ink-3)">\xB7 '+esc(e.actor_role||'\u2014')+'</span>';
      }
      async function loadRole(){
        try{
          const r=await fetch('/api/account'); if(!r.ok) return;
          const a=await r.json();
          __isAdmin=['admin','owner'].indexOf(a.role)>=0;
          document.getElementById('auditBody').style.display=__isAdmin?'block':'none';
          document.getElementById('auditDenied').style.display=__isAdmin?'none':'block';
          if(__isAdmin) await loadTrail();
        }catch(e){}
      }
      // The action box filters as you type, so debounce it \u2014 one request per pause,
      // not one per keystroke.
      var __trailTimer=null;
      function queueTrail(){
        if(__trailTimer) clearTimeout(__trailTimer);
        __trailTimer=setTimeout(loadTrail,250);
      }
      async function loadTrail(){
        if(!__isAdmin) return;
        var q=new URLSearchParams();
        q.set('limit','200');
        var action=(document.getElementById('fltAction').value||'').trim();
        if(action) q.set('action',action);
        var et=document.getElementById('fltEntityType').value; if(et) q.set('entityType',et);
        var actor=document.getElementById('fltActor').value; if(actor) q.set('actor',actor);
        var days=Number(document.getElementById('fltSince').value)||0;
        if(days) q.set('since',String(Date.now()-days*86400000));
        const r=await fetch('/api/audit?'+q.toString());
        if(!r.ok){ document.getElementById('auditRows').innerHTML='<tr><td colspan="5" class="muted">Could not load the trail \u2014 refresh to try again.</td></tr>'; return; }
        const {entries}=await r.json();
        document.getElementById('auditRows').innerHTML=(entries||[]).map(function(e){
          return '<tr>'
            +'<td style="white-space:nowrap">'+esc(whenLabel(e.created_at))+'</td>'
            +'<td>'+actorCell(e)+'</td>'
            +'<td style="white-space:nowrap">'+esc(e.action)+'</td>'
            +'<td>'+esc(e.entity_type)+'</td>'
            +'<td>'+esc(e.summary||'')+'</td>'
            +'</tr>';
        }).join('') || '<tr><td colspan="5" style="color:var(--ink-3)">Nothing recorded yet for these filters.</td></tr>';
      }
      loadRole();
    ` } })
] }), "Audit");
