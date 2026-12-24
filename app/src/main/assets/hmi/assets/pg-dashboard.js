/* =========================================================================
   PENGROW — Scrollable Template-Matched Dashboard Overview Component
   Ultra-simple, visual, universally understandable (big icons, short words,
   clear colors, crisp ₹ Rupee currency, live kitchen progress bar).
   100% English — zero Telugu. All underlying status keys remain untouched.
   ========================================================================= */
(function () {
  "use strict";

  function Ico(l, paths, size, sw) {
    return l.jsx("svg", {
      width: size || 20,
      height: size || 20,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: sw || 2.1,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      children: (Array.isArray(paths) ? paths : [paths]).map(function (d, i) {
        return l.jsx("path", { d: d }, i);
      })
    });
  }

  function RupeeIco(l, size) {
    return l.jsx("svg", {
      width: size || 20,
      height: size || 20,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2.2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      children: [
        l.jsx("path", { d: "M6 4h12" }, 0),
        l.jsx("path", { d: "M6 9h12" }, 1),
        l.jsx("path", { d: "M9 4c3 0 5 2 5 5s-2 5-5 5H6l8 6" }, 2)
      ]
    });
  }

  function formatTableNum(tableId) {
    var raw = String(tableId || "01").replace(/[^0-9A-Za-z]/g, "").replace(/^T/i, "");
    if (/^\d$/.test(raw)) return "0" + raw;
    return raw || "01";
  }

  /* Simple, unmistakable visual status metadata (maps 1:1 to existing DB keys) */
  var STATUS_META = [
    {
      key: "Pending",
      label: "Waiting",
      colorVar: "var(--pgd-st-pending)",
      softVar: "var(--pgd-st-pending-soft)",
      icon: ["M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z", "M12 6v6l4 2"]
    },
    {
      key: "Preparing",
      label: "Cooking",
      colorVar: "var(--pgd-st-preparing)",
      softVar: "var(--pgd-st-preparing-soft)",
      icon: ["M5 12h14l-1.2 7H6.2z", "M3 12h18", "M9 5v3", "M12 3v5", "M15 5v3"]
    },
    {
      key: "Ready",
      label: "Ready!",
      colorVar: "var(--pgd-st-ready)",
      softVar: "var(--pgd-st-ready-soft)",
      icon: ["M12 6a7.5 7.5 0 0 0-7.5 7.5h15A7.5 7.5 0 0 0 12 6Z", "M12 6V4", "M2 16.5h20"]
    },
    {
      key: "Out for delivery",
      label: "On the Way",
      colorVar: "var(--pgd-st-delivery)",
      softVar: "var(--pgd-st-delivery-soft)",
      icon: ["M5 10h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z", "M12 4v6", "M9 14h.01", "M15 14h.01"]
    },
    {
      key: "Completed",
      label: "Done",
      colorVar: "var(--pgd-st-completed)",
      softVar: "var(--pgd-st-completed-soft)",
      icon: "M20 6L9 17l-5-5"
    },
    {
      key: "Cancelled",
      label: "Cancelled",
      colorVar: "var(--pgd-st-cancelled)",
      softVar: "var(--pgd-st-cancelled-soft)",
      icon: ["M18 6L6 18", "M6 6l12 12"]
    }
  ];

  var FRIENDLY_LABEL = {
    "Pending": "Waiting",
    "Preparing": "Cooking",
    "Ready": "Ready to Serve!",
    "Out for delivery": "On the Way",
    "Completed": "Done",
    "Cancelled": "Cancelled"
  };

  var NEXT_ACTION = {
    "Ready": { next: "Out for delivery", label: "SEND FOOD", icon: "M5 12h14M13 6l6 6-6 6" },
    "Out for delivery": { next: "Completed", label: "MARK DONE", icon: "M20 6L9 17l-5-5" },
    "Preparing": { next: "Ready", label: "FOOD READY", icon: "M20 6L9 17l-5-5" },
    "Pending": { next: "Preparing", label: "START COOKING", icon: "M8 5v14l11-7z" }
  };

  function getTemplateTag(templateId) {
    var map = {
      template1: "Classic Bistro",
      template2: "Fresh Modern",
      template3: "Midnight Luxe",
      template4: "Sakura Dining",
      template5: "Artisan Lounge",
      template6: "Calm Minimal"
    };
    return map[templateId] || "Restaurant";
  }

  function PgDashboardOverview(props) {
    var rt = window.__PG_HMI_RUNTIME__;
    if (!rt || !rt.React || !rt.jsx) return null;
    var O = rt.React;
    var l = rt.jsx;

    var config = props.config || {};
    var logo = props.logo || null;
    var data = props.data || { orders: [], robots: [], tables: [], alerts: [] };
    var setData = props.setData;
    var dateRange = props.dateRange || "This week";
    var setDateRange = props.setDateRange;
    var billingTotal = props.billingTotal || 0;
    var filteredOrders = props.filteredOrders || [];
    var activeOrders = props.activeOrders || [];
    var onlineRobots = props.onlineRobots || [];
    var openAlerts = props.openAlerts || [];
    var templateId = props.templateId || "template1";
    var onNavigate = props.onNavigate;
    var onUploadLogo = props.onUploadLogo;
    var formatMoney = props.formatMoney || function (n) { return "₹" + Number(n || 0).toFixed(2); };
    var orderTotal = props.orderTotal || function () { return 0; };
    var showToast = props.showToast;
    var CA = props.CA || {};

    var filterState = O.useState("active");
    var statusFilter = filterState[0];
    var setStatusFilter = filterState[1];

    var expandState = O.useState(false);
    var showMoreOrders = expandState[0];
    var setShowMoreOrders = expandState[1];

    var statusSrc = statusFilter === "active" ? activeOrders : (data.orders || []);
    var billedCount = filteredOrders.filter(function (o) { return o.status !== "Cancelled"; }).length;

    /* Live kitchen pipeline counts for visual progress bar */
    var flowTotal = Math.max(1, activeOrders.length);
    var waitCnt = activeOrders.filter(function (o) { return o.status === "Pending"; }).length;
    var cookCnt = activeOrders.filter(function (o) { return o.status === "Preparing"; }).length;
    var readyCnt = activeOrders.filter(function (o) { return o.status === "Ready"; }).length;
    var wayCnt = activeOrders.filter(function (o) { return o.status === "Out for delivery"; }).length;

    /* Prioritize Ready → Out for delivery → Preparing → Pending */
    var PRIORITY = { "Ready": 0, "Out for delivery": 1, "Preparing": 2, "Pending": 3 };
    var sortedActive = activeOrders.slice().sort(function (a, b) {
      var pa = PRIORITY[a.status] != null ? PRIORITY[a.status] : 9;
      var pb = PRIORITY[b.status] != null ? PRIORITY[b.status] : 9;
      if (pa !== pb) return pa - pb;
      return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
    });

    var featuredOrder = sortedActive[0] || null;
    var remainingOrders = sortedActive.slice(1);

    function handleAdvanceOrder(ord, nextStatus) {
      if (!ord || !nextStatus || !setData) return;
      var allowed = CA[ord.status] || [];
      if (allowed.length && allowed.indexOf(nextStatus) === -1) return;
      setData(function (prev) {
        var nextOrders = (prev.orders || []).map(function (o) {
          return o.id === ord.id ? Object.assign({}, o, { status: nextStatus }) : o;
        });
        var tblBusy = nextOrders.some(function (o) {
          return o.tableId === ord.tableId && o.status !== "Completed" && o.status !== "Cancelled";
        });
        var botBusy = nextOrders.some(function (o) {
          return o.robotId === ord.robotId && o.status !== "Completed" && o.status !== "Cancelled";
        });
        return Object.assign({}, prev, {
          orders: nextOrders,
          robots: (prev.robots || []).map(function (r) {
            if (r.id !== ord.robotId || botBusy) return r;
            if (nextStatus === "Completed" || nextStatus === "Cancelled") {
              return Object.assign({}, r, { task: "Available" });
            }
            return Object.assign({}, r, { task: nextStatus + " order #" + ord.id, location: ord.tableId });
          }),
          tables: (prev.tables || []).map(function (tb) {
            if (tb.id !== ord.tableId) return tb;
            return Object.assign({}, tb, { status: tblBusy ? "Occupied" : "Available" });
          })
        });
      });
      if (showToast) {
        var nice = (FRIENDLY_LABEL[nextStatus] || nextStatus).replace(/!$/, "");
        showToast("Updated!", "Order #" + ord.id + " is now " + nice + ".");
      }
    }

    var shortDateLabel = dateRange === "Today" ? "Today's Sales" : dateRange + " Sales";

    return l.jsxs("div", {
      className: "pgd-wrap",
      "data-tpl": templateId,
      children: [
        /* ---- Bespoke Template Brand Header ---- */
        l.jsxs("header", {
          className: "pgd-topbar",
          children: [
            l.jsxs("div", {
              className: "pgd-brand",
              children: [
                l.jsx("button", {
                  type: "button",
                  className: "pgd-logo-btn",
                  title: "Tap to change logo",
                  onClick: onUploadLogo,
                  children: logo
                    ? l.jsx("img", { src: logo, alt: config.restaurantName || "Logo" })
                    : Ico(l, ["M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z", "M6 17h12"], 22, 1.9)
                }),
                l.jsxs("div", {
                  className: "pgd-brand-text",
                  children: [
                    l.jsx("p", { className: "pgd-brand-name", children: config.restaurantName || "Restaurant" }),
                    l.jsx("p", { className: "pgd-brand-sub", children: config.tagline || getTemplateTag(templateId) })
                  ]
                })
              ]
            }),
            l.jsxs("div", {
              className: "pgd-top-actions",
              children: [
                l.jsxs("button", {
                  type: "button",
                  className: "pgd-top-circle",
                  "aria-label": "Open Alerts",
                  onClick: function () { onNavigate && onNavigate("Alerts"); },
                  children: [
                    Ico(l, ["M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9", "M13.73 21a2 2 0 0 1-3.46 0"], 19, 2.1),
                    openAlerts.length > 0 && l.jsx("span", {
                      className: "pgd-badge-num",
                      children: openAlerts.length > 9 ? "9+" : String(openAlerts.length)
                    })
                  ]
                }),
                l.jsx("button", {
                  type: "button",
                  className: "pgd-top-circle",
                  "aria-label": "Open Profile",
                  onClick: function () { onNavigate && onNavigate("Settings"); },
                  children: Ico(l, ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 20c0-4 3.6-7 8-7s8 3 8 7"], 19, 2.1)
                })
              ]
            })
          ]
        }),

        /* ---- Simple Greeting + Crisp White Date Pill ---- */
        l.jsxs("div", {
          className: "pgd-greeting-row",
          children: [
            l.jsxs("div", {
              style: { minWidth: 0 },
              children: [
                l.jsx("h1", { className: "pgd-greeting-title", children: "Welcome 👋" }),
                l.jsxs("p", {
                  className: "pgd-greeting-sub",
                  children: [
                    l.jsx("span", { className: "pgd-live-dot", "aria-hidden": "true" }),
                    activeOrders.length > 0
                      ? activeOrders.length + (activeOrders.length === 1 ? " order running now" : " orders running now")
                      : "Kitchen is calm & ready"
                  ]
                })
              ]
            }),
            l.jsxs("div", {
              className: "pgd-date-pill",
              children: [
                Ico(l, ["M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "M16 2v4", "M8 2v4", "M3 10h18"], 14, 2),
                l.jsx("span", { className: "pgd-date-label", children: dateRange }),
                Ico(l, "M6 9l6 6 6-6", 13, 2.5),
                l.jsxs("select", {
                  className: "pgd-date-select-native",
                  "aria-label": "Choose date range",
                  value: dateRange,
                  onChange: function (e) { setDateRange && setDateRange(e.target.value); },
                  children: [
                    l.jsx("option", { value: "Today", children: "Today" }),
                    l.jsx("option", { value: "Yesterday", children: "Yesterday" }),
                    l.jsx("option", { value: "This week", children: "This week" }),
                    l.jsx("option", { value: "This month", children: "This month" })
                  ]
                })
              ]
            })
          ]
        }),

        /* ---- Crystal-Clear Money & Orders Card (Crisp ₹ Rupee Icon!) ---- */
        l.jsxs("section", {
          className: "pgd-card pgd-billing-card",
          "aria-label": "Sales and orders summary",
          children: [
            l.jsxs("div", {
              className: "pgd-bill-col",
              children: [
                l.jsx("span", { className: "pgd-bill-ico", children: RupeeIco(l, 20) }),
                l.jsx("div", { className: "pgd-bill-val", children: formatMoney(billingTotal) }),
                l.jsx("div", { className: "pgd-bill-label", children: shortDateLabel }),
                l.jsx("div", { className: "pgd-bill-meta", children: billedCount + (billedCount === 1 ? " bill" : " bills") })
              ]
            }),
            l.jsx("div", { className: "pgd-vdiv", "aria-hidden": "true" }),
            l.jsxs("div", {
              className: "pgd-bill-col is-orders",
              children: [
                l.jsx("span", {
                  className: "pgd-bill-ico",
                  children: Ico(l, ["M6 7h12l1.5 13H4.5Z", "M9 7a3 3 0 0 1 6 0"], 20, 2.1)
                }),
                l.jsx("div", { className: "pgd-bill-val", children: String(filteredOrders.length) }),
                l.jsx("div", { className: "pgd-bill-label", children: "Total Orders" }),
                l.jsx("div", { className: "pgd-bill-meta", children: activeOrders.length + " active" })
              ]
            })
          ]
        }),

        /* ---- 3 Big Friendly Picture Tiles (Template-Harmonized!) ---- */
        l.jsxs("section", {
          className: "pgd-kpi-grid",
          "aria-label": "Live summary tiles",
          children: [
            l.jsxs("button", {
              type: "button",
              className: "pgd-kpi-card is-orders",
              onClick: function () { onNavigate && onNavigate("Orders"); },
              children: [
                l.jsx("span", {
                  className: "pgd-kpi-ico-ring",
                  children: Ico(l, ["M12 6a7.5 7.5 0 0 0-7.5 7.5h15A7.5 7.5 0 0 0 12 6Z", "M12 6V4", "M2 16.5h20"], 22, 2.1)
                }),
                l.jsx("span", { className: "pgd-kpi-num", children: String(activeOrders.length) }),
                l.jsx("span", { className: "pgd-kpi-lbl", children: "Orders" }),
                l.jsxs("span", { className: "pgd-kpi-pill", children: ["View ", Ico(l, "M9 18l6-6-6-6", 11, 2.8)] })
              ]
            }),
            l.jsxs("button", {
              type: "button",
              className: "pgd-kpi-card is-robots",
              onClick: function () { onNavigate && onNavigate("Robots"); },
              children: [
                l.jsx("span", {
                  className: "pgd-kpi-ico-ring",
                  children: Ico(l, ["M5 8h14v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z", "M12 4v4", "M9 13h.01", "M15 13h.01"], 22, 2.1)
                }),
                l.jsx("span", { className: "pgd-kpi-num", children: onlineRobots.length + "/" + (data.robots || []).length }),
                l.jsx("span", { className: "pgd-kpi-lbl", children: "Robots" }),
                l.jsxs("span", { className: "pgd-kpi-pill", children: ["View ", Ico(l, "M9 18l6-6-6-6", 11, 2.8)] })
              ]
            }),
            l.jsxs("button", {
              type: "button",
              className: "pgd-kpi-card is-alerts",
              onClick: function () { onNavigate && onNavigate("Alerts"); },
              children: [
                l.jsx("span", {
                  className: "pgd-kpi-ico-ring",
                  children: Ico(l, ["M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9", "M13.73 21a2 2 0 0 1-3.46 0"], 21, 2.1)
                }),
                l.jsx("span", { className: "pgd-kpi-num", children: String(openAlerts.length) }),
                l.jsx("span", { className: "pgd-kpi-lbl", children: "Alerts" }),
                l.jsxs("span", { className: "pgd-kpi-pill", children: ["View ", Ico(l, "M9 18l6-6-6-6", 11, 2.8)] })
              ]
            })
          ]
        }),

        /* ---- Super-Simple Visual Order Status (Progress Bar + Simple Words + Icons!) ---- */
        l.jsxs("section", {
          className: "pgd-card",
          "aria-label": "Order progress",
          children: [
            l.jsxs("div", {
              className: "pgd-sec-head",
              children: [
                l.jsx("h2", { className: "pgd-sec-title", children: "Order Progress" }),
                l.jsxs("button", {
                  type: "button",
                  className: "pgd-filter-btn",
                  onClick: function () { setStatusFilter(function (v) { return v === "active" ? "all" : "active"; }); },
                  children: [statusFilter === "active" ? "Live" : "All", Ico(l, "M6 9l6 6 6-6", 12, 2.6)]
                })
              ]
            }),

            /* Visual color-coded live flow bar */
            activeOrders.length > 0 && l.jsxs("div", {
              className: "pgd-flow-bar",
              "aria-hidden": "true",
              children: [
                waitCnt > 0 && l.jsx("div", { style: { flex: waitCnt / flowTotal, background: "var(--pgd-st-pending)" } }),
                cookCnt > 0 && l.jsx("div", { style: { flex: cookCnt / flowTotal, background: "var(--pgd-st-preparing)" } }),
                readyCnt > 0 && l.jsx("div", { style: { flex: readyCnt / flowTotal, background: "var(--pgd-st-ready)" } }),
                wayCnt > 0 && l.jsx("div", { style: { flex: wayCnt / flowTotal, background: "var(--pgd-st-delivery)" } })
              ]
            }),

            l.jsx("div", {
              className: "pgd-status-list",
              children: STATUS_META.map(function (st) {
                var cnt = statusSrc.filter(function (o) { return o.status === st.key; }).length;
                var showChips = Math.min(cnt, 4);
                var chips = [];
                for (var i = 0; i < showChips; i++) chips.push(i);
                return l.jsxs("button", {
                  key: st.key,
                  type: "button",
                  className: "pgd-status-row",
                  "data-highlight": cnt > 0 ? "true" : "false",
                  onClick: function () { onNavigate && onNavigate("Orders"); },
                  children: [
                    l.jsx("span", {
                      className: "pgd-st-ico",
                      style: { background: st.softVar, color: st.colorVar },
                      children: Ico(l, st.icon, 17, 2.2)
                    }),
                    l.jsx("span", { className: "pgd-st-name", children: st.label }),
                    l.jsx("span", {
                      className: "pgd-st-chips",
                      children: cnt === 0
                        ? l.jsx("span", { className: "pgd-st-none", children: "—" })
                        : chips.map(function (idx) {
                            return l.jsx("span", {
                              className: "pgd-st-mini",
                              style: { background: st.colorVar },
                              children: Ico(l, ["M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2", "M9 2h6v4H9z"], 12, 2.3)
                            }, idx);
                          })
                    }),
                    l.jsx("span", {
                      className: "pgd-st-count",
                      style: { color: cnt > 0 ? st.colorVar : "var(--pgd-muted)" },
                      children: String(cnt)
                    })
                  ]
                }, st.key);
              })
            })
          ]
        }),

        /* ---- Unmissable Hero Table Card (One Big Clear Action Button!) ---- */
        l.jsxs("section", {
          className: "pgd-card",
          "aria-label": "Next order to handle",
          children: [
            l.jsxs("div", {
              className: "pgd-sec-head",
              children: [
                l.jsx("h2", { className: "pgd-sec-title", children: "Next Order" }),
                l.jsxs("button", {
                  type: "button",
                  className: "pgd-link-btn",
                  onClick: function () { onNavigate && onNavigate("Orders"); },
                  children: ["See All ", Ico(l, "M9 18l6-6-6-6", 13, 2.6)]
                })
              ]
            }),

            !featuredOrder
              ? l.jsxs("div", {
                  className: "pgd-empty-calm",
                  children: [
                    l.jsx("span", { className: "pgd-empty-ico", children: Ico(l, "M20 6L9 17l-5-5", 26, 2.6) }),
                    l.jsx("strong", { children: "All Done!" }),
                    l.jsx("span", { children: "No waiting orders right now." })
                  ]
                })
              : (function () {
                  var itemCnt = (featuredOrder.items || []).reduce(function (a, b) { return a + (b.quantity || 1); }, 0);
                  var act = NEXT_ACTION[featuredOrder.status];
                  var friendly = FRIENDLY_LABEL[featuredOrder.status] || featuredOrder.status;
                  return l.jsxs("div", {
                    className: "pgd-featured-card",
                    "data-status": featuredOrder.status,
                    children: [
                      l.jsxs("div", {
                        className: "pgd-featured-top",
                        children: [
                          l.jsxs("div", {
                            className: "pgd-table-badge",
                            children: [
                              l.jsx("span", { className: "pgd-table-lbl", children: "TABLE" }),
                              l.jsx("span", { className: "pgd-table-num", children: formatTableNum(featuredOrder.tableId) })
                            ]
                          }),
                          l.jsxs("div", {
                            className: "pgd-feat-info",
                            children: [
                              l.jsx("h3", { className: "pgd-feat-status", children: friendly }),
                              l.jsx("p", { className: "pgd-feat-order", children: "#" + featuredOrder.id + "  ·  " + (itemCnt === 1 ? "1 Item" : itemCnt + " Items") }),
                              l.jsx("p", { className: "pgd-feat-price", children: formatMoney(orderTotal(featuredOrder)) })
                            ]
                          })
                        ]
                      }),
                      act && l.jsxs("button", {
                        type: "button",
                        className: "pgd-take-btn",
                        onClick: function () { handleAdvanceOrder(featuredOrder, act.next); },
                        children: [Ico(l, act.icon, 19, 2.8), act.label]
                      })
                    ]
                  });
                })(),

            remainingOrders.length > 0 && l.jsxs(l.Fragment, {
              children: [
                l.jsxs("button", {
                  type: "button",
                  className: "pgd-more-orders-btn",
                  onClick: function () { setShowMoreOrders(function (v) { return !v; }); },
                  children: [
                    Ico(l, ["M5 8h14v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z", "M12 4v4", "M9 13h.01", "M15 13h.01"], 16, 2.1),
                    remainingOrders.length + (remainingOrders.length === 1 ? " more order" : " more orders"),
                    Ico(l, showMoreOrders ? "M18 15l-6-6-6 6" : "M9 18l6-6-6-6", 14, 2.5)
                  ]
                }),
                showMoreOrders && l.jsx("div", {
                  className: "pgd-mini-orders-list",
                  children: remainingOrders.map(function (ord) {
                    var cnt = (ord.items || []).reduce(function (a, b) { return a + (b.quantity || 1); }, 0);
                    var act = NEXT_ACTION[ord.status];
                    var fLbl = FRIENDLY_LABEL[ord.status] || ord.status;
                    return l.jsxs("div", {
                      key: ord.id,
                      className: "pgd-mini-order-row",
                      children: [
                        l.jsxs("div", {
                          style: { flex: 1, minWidth: 0 },
                          children: [
                            l.jsx("div", {
                              style: { fontSize: "13.5px", fontWeight: 800, color: "var(--pgd-text)" },
                              children: "Table " + formatTableNum(ord.tableId) + "  ·  #" + ord.id
                            }),
                            l.jsx("div", {
                              style: { fontSize: "11.5px", color: "var(--pgd-muted)", marginTop: "2px", fontWeight: 600 },
                              children: fLbl + "  ·  " + cnt + " items  ·  " + formatMoney(orderTotal(ord))
                            })
                          ]
                        }),
                        act && l.jsx("button", {
                          type: "button",
                          className: "pgd-mini-order-action",
                          onClick: function () { handleAdvanceOrder(ord, act.next); },
                          children: act.label === "SEND FOOD" ? "Send" : act.label === "START COOKING" ? "Cook" : act.label === "FOOD READY" ? "Ready" : "Done"
                        })
                      ]
                    }, ord.id);
                  })
                })
              ]
            })
          ]
        }),

        /* ---- 4 Big Friendly Picture Shortcuts ---- */
        l.jsxs("section", {
          className: "pgd-quick-grid",
          "aria-label": "Quick buttons",
          children: [
            l.jsxs("button", {
              type: "button",
              className: "pgd-quick-btn",
              onClick: function () { onNavigate && onNavigate("Analytics"); },
              children: [
                l.jsx("span", { className: "pgd-quick-ico", children: Ico(l, ["M18 20V10", "M12 20V4", "M6 20v-6"], 20, 2.2) }),
                "Sales"
              ]
            }),
            l.jsxs("button", {
              type: "button",
              className: "pgd-quick-btn",
              onClick: function () { onNavigate && onNavigate("Menu"); },
              children: [
                l.jsx("span", { className: "pgd-quick-ico", children: Ico(l, ["M4 6h16", "M4 12h16", "M4 18h10"], 20, 2.2) }),
                "Menu"
              ]
            }),
            l.jsxs("button", {
              type: "button",
              className: "pgd-quick-btn",
              onClick: function () { onNavigate && onNavigate("Tables"); },
              children: [
                l.jsx("span", { className: "pgd-quick-ico", children: Ico(l, ["M4 7h16v4H4z", "M6 11v9", "M18 11v9"], 20, 2.2) }),
                "Tables"
              ]
            }),
            l.jsxs("button", {
              type: "button",
              className: "pgd-quick-btn",
              onClick: function () { onNavigate && onNavigate("Robots"); },
              children: [
                l.jsx("span", { className: "pgd-quick-ico", children: Ico(l, ["M5 8h14v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z", "M12 4v4"], 20, 2.2) }),
                "Robots"
              ]
            })
          ]
        })
      ]
    });
  }

  window.PgDashboardOverview = PgDashboardOverview;
})();
