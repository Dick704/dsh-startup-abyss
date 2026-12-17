// Settings slot based on the QIFANAI DSH plugin contract. See LICENSE.
window.__ModuleLoader__.load({ id: 'dsh-startup-abyss', factory(require) {
  const React = require('react');
  const { createElement: h, useState, useEffect } = React;
  const endpoint = '/api/dsh-abyss/config';
  const modes = [['session', '每次会话'], ['daily', '每天一次'], ['always', '每次启动']];
  const durations = [
    ['cinematic', '电影版', '交互', '点击胸盘继续，随时接管仪表。'],
    ['standard', '标准版', '约 11 秒', '自动播放精华，按 I 进入仪表或按 X 检查机械。'],
    ['instant', '极速版', '约 2 秒', '无声鲸鱼标志，无需 WebGL。']
  ];
  const css = [
    '.abyss-panel{--line:var(--dsw-alias-border-l2,#899aa641);--sub:var(--dsw-alias-label-secondary,#7c8e9c);--tint:#137b91;--pale:#2aa5bd12;max-width:760px;color:var(--dsw-alias-label-primary,inherit);font:400 13px/1.5 system-ui,sans-serif;container-type:inline-size}',
    '.abyss-panel *{box-sizing:border-box}',
    '.abyss-panel button{font:inherit;color:inherit;border:1px solid var(--line);background:transparent;border-radius:8px;padding:7px 13px;cursor:pointer;line-height:1.35}',
    '.abyss-panel button:enabled:hover{border-color:#31abc5;background-color:var(--pale)}',
    '.abyss-panel :is(button,input):focus-visible{outline:2px solid #1da0bd;outline-offset:3px}',
    '.abyss-panel :disabled{opacity:.5;cursor:default}',
    '.abyss-panel .ab-sea{isolation:isolate;position:relative;overflow:hidden;padding:20px 22px 18px;border-radius:15px;color:#e8f7ff;background:radial-gradient(ellipse at 75% -25%,#216a83 0,transparent 57%),linear-gradient(116deg,#08121e,#0b2233 69%,#041321);border:1px solid #32788a55}',
    '.abyss-panel .ab-sea svg{position:absolute;right:-9px;top:0;height:100%;z-index:-1;pointer-events:none}',
    '.abyss-panel .ab-sea h2{margin:0;color:white;font:600 28px/1.25 system-ui,sans-serif;letter-spacing:.16em}',
    '.abyss-panel .ab-sea p{margin:3px 0 15px;color:#aed0df;font-size:12px;letter-spacing:.06em}',
    '.abyss-panel .ab-sea button{border-color:#87bfd563;color:#eefaff;background:#0b1e2bcc}',
    '.abyss-panel .ab-sea button:enabled:hover{background:#123851}',
    '.abyss-panel .ab-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.abyss-panel .ab-body{padding:0 16px;border:1px solid var(--line);border-radius:12px;margin-top:14px}',
    '.abyss-panel .ab-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:13px 0}',
    '.abyss-panel .ab-row+.ab-row{border-top:1px solid var(--line)}',
    '.abyss-panel .ab-row strong{display:block;font-size:13px;font-weight:550}',
    '.abyss-panel small{display:block;color:var(--sub);font-size:12px;margin-top:3px}',
    '.abyss-panel .ab-switch{padding:3px;width:36px;height:21px;background:#8498a74a;border:none;border-radius:14px}',
    '.abyss-panel .ab-switch:after{content:"";display:block;width:15px;height:15px;background:white;border-radius:50%;box-shadow:0 1px 3px #08162540}',
    '.abyss-panel .ab-switch[aria-checked=true],.abyss-panel .ab-switch[aria-checked=true]:hover{background:#1787a2}',
    '.abyss-panel .ab-switch[aria-checked=true]:after{margin-left:15px}',
    '.abyss-panel .ab-choices{display:flex;gap:5px;flex-wrap:wrap}',
    '.abyss-panel .ab-choices button{font-size:12px;padding:6px 10px}',
    '.abyss-panel button[aria-pressed=true]{border-color:#2594aeab;color:var(--tint);background:var(--pale);font-weight:600}',
    '.abyss-panel .ab-options{flex:0 0 100%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
    '.abyss-panel .ab-options button{text-align:left;padding:10px 13px}',
    '.abyss-panel .ab-options span{display:block;font-size:11px;margin-top:3px;opacity:.85;font-weight:400}',
    '.abyss-panel .ab-level{display:flex;gap:9px;align-items:center}',
    '.abyss-panel input[type=range]{min-width:0;width:min(180px,48cqw);accent-color:#1689a2;margin:0}',
    '.abyss-panel output{min-width:4ch;text-align:right;font:12px ui-monospace,monospace}',
    '.abyss-panel footer{margin-top:14px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between}',
    '.abyss-panel [role=status]{font-size:12px;color:var(--sub)}',
    '.abyss-panel [role=alert]{color:#d86e45}',
    '.abyss-panel .ab-save,.abyss-panel .ab-save:enabled:hover{background:#126e83;color:white;border-color:transparent}',
    '@media(prefers-color-scheme:dark){.abyss-panel{--tint:#8cddeb;--pale:#3ab3cd1c}}',
    '@container(max-width:435px){.abyss-panel .ab-sea svg{opacity:.45;right:-74px}.abyss-panel .ab-body{padding:0 12px}.abyss-panel .ab-options button{padding:9px 7px}.abyss-panel .ab-choices button{padding:6px 8px}}'
  ].join('\n');

  function Sonar() {
    const stroke = '#99dfef';
    return h('svg', { viewBox: '0 0 300 148', fill: 'none', 'aria-hidden': true },
      [40, 54, 75, 76.5, 92, 118].map((r,i)=>h('circle', {
        key: r, cx: 202, cy: 80, r, stroke, strokeOpacity: i===3 ? .46 : .17,
        strokeDasharray: i===1 ? '1 4.67' : i===3 ? '1 8.24' : undefined,
        strokeWidth: i===3 ? 5 : 1
      })),
      h('path', { d: 'M4 80H300M202 0V148M141 19l124 124M143 139L266 16', stroke, opacity: .1 }),
      h('path', { d: 'M202 80l40-37a54 54 0 0 1 13 34z', fill: stroke, opacity: .15 }),
      h('path', { d: 'M202 80l40-37M152 61a54 54 0 0 0 64 71', stroke, strokeWidth: 1.5, opacity: .75 }),
      h('circle', { cx: 202, cy: 80, r: 3.5, fill: '#c4edf7' }),
      h('circle', { cx: 238, cy: 47, r: 3, fill: '#ffc47f' }),
      h('circle', { cx: 238, cy: 47, r: 8, stroke: '#ffc47f', opacity: .48 })
    );
  }

  async function request(patch, signal) {
    const res = await fetch(endpoint, {
      cache: 'no-store', signal,
      ...(patch ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(patch) } : {})
    });
    if (!res.ok) throw new Error('Abyss preferences unavailable');
    const data = await res.json();
    if (!data.ok || !data.config || !data.defaults) throw new Error('Invalid preferences');
    return data;
  }

  function Panel() {
    const [saved, setSaved] = useState(null);
    const [draft, setDraft] = useState(null);
    const [defaults, setDefaults] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [attempt, reload] = useState(0);
    function accept(result) {
      setSaved(result.config); setDraft(result.config); setDefaults(result.defaults);
    }
    useEffect(() => {
      const control = new AbortController();
      setError('');
      request(null, control.signal).then(accept).catch(() => {
        if (!control.signal.aborted) setError('无法读取启动设置。');
      });
      return () => control.abort();
    }, [attempt]);

    const wrap = (...children) => h('section', { className: 'abyss-panel', 'aria-label': 'Abyss 启动设置' },
      h('style', null, css), ...children);
    if (!draft) return wrap(error
      ? h('div', { role: 'alert' }, error, ' ', h('button', { type: 'button', onClick: () => reload(n=>n+1) }, '重试'))
      : h('div', { role: 'status' }, '正在读取启动设置…'));

    const patch = Object.fromEntries(Object.entries(draft).filter(([k,v])=>v!==saved[k]));
    const dirty = Object.keys(patch).length > 0;
    function edit(key, value) {
      setError('');
      setDraft(prev => ({ ...prev, [key]: value }));
    }
    async function save() {
      if (busy || !dirty) return;
      setBusy(true); setError('');
      try {
        const result = await request(patch);
        accept(result);
        window.__DSH_ABYSS_API__?.applyConfig?.(result.config);
      } catch {
        setError('设置保存失败，请重试。');
      } finally {
        setBusy(false);
      }
    }
    function play(action) {
      setError('');
      const api = window.__DSH_ABYSS_API__;
      if (typeof api?.[action] !== 'function') return setError('请重新打开工作台以加载 Abyss。');
      if (api[action]() === false) setError('当前无法播放，请稍后重试。');
    }

    const row = (key, title, control, hint) =>
      h('div', { className: 'ab-row', 'data-abyss-field': key },
        h('div', null, h('strong', null, title), hint ? h('small', null, hint) : null), control);
    const toggle = (key, title, hint) => row(key, title,
      h('button', {
        type: 'button', role: 'switch', className: 'ab-switch', 'aria-label': title,
        'aria-checked': draft[key], disabled: busy, onClick: () => edit(key, !draft[key])
      }), hint);
    const group = (key, title, values, className) => h('div', { className, role: 'group', 'aria-label': title },
      values.map(([value,label,caption])=>h('button', {
        key: value, type: 'button', 'data-value': value, disabled: busy, 'aria-pressed': draft[key]===value,
        onClick: () => edit(key, value)
      }, label, caption ? h('span', null, caption) : null)));
    const action = (key,label,onClick,disabled=false) => h('button', {
      type: 'button', 'data-abyss-action': key, disabled: busy||disabled, onClick,
      className: key==='save' ? 'ab-save' : undefined
    }, label);
    const lock = !draft.enabled || dirty;
    return wrap(
      h('header', { className: 'ab-sea' },
        h(Sonar), h('h2', null, 'ABYSS'), h('p', null, '深海启动'),
        h('div', { className: 'ab-actions' },
          action('replay','重新播放',()=>play('replay'),lock),
          action('review','回看仪表',()=>play('review'),lock))),
      h('div', { className: 'ab-body' },
        toggle('enabled','启用启动动画'),
        h('div', { className: 'ab-row', 'data-abyss-field': 'duration' },
          h('strong', null, '播放版本'),
          group('duration','播放版本',durations,'ab-options'),
          h('small', null, durations.find(d=>d[0]===draft.duration)?.[3])),
        row('mode','播放频率',group('mode','播放频率',modes,'ab-choices'))),
      h('div', { className: 'ab-body' },
        toggle('allowSkip','允许跳过','按 Esc 或点击右上角跳过。'),
        toggle('reducedMotion','减少动态效果','减少视差，缩短进入工作台的过渡。'),
        toggle('sound','启动声音',draft.duration==='instant'?'极速版始终静音。':null),
        row('volume','音量',h('div', { className: 'ab-level' },
          h('input', {
            type: 'range', min: 0, max: 100, step: 1, 'aria-label': '音量', value: draft.volume,
            disabled: busy||!draft.sound||draft.duration==='instant',
            onChange: e=>edit('volume',Number(e.target.value))
          }), h('output', null, draft.volume+'%')))),
      h('footer', null,
        h('div', { className: 'ab-actions' },
          action('save',busy?'保存中…':'保存',save,!dirty),
          action('defaults','恢复默认',()=>{setDraft(defaults);setError('')}),
          dirty ? action('discard','放弃修改',()=>{setDraft(saved);setError('')}) : null),
        h('span', { role: error?'alert':'status' },
          error || (dirty?'保存后即可预览。':draft.enabled?'设置已保存。':'已关闭启动动画。'))));
  }

  function apply(ctx) {
    ctx.effect(() => ctx.slots.inject('settings.section', () =>
      ctx.slots.register({ name: 'settings.section', id: 'abyss', order: 16, label: () => 'Abyss 启动', children: {} }, Panel)));
  }
  return { apply, inject: ['slots'] };
}});
