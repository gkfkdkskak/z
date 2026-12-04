
(() => {
    const modal = document.getElementById('briefing-modal');
    if (!modal) return;
    const empty = /^(?:예정된 휴일이|장비 대여 기록이|미완료된 현장 요청사항이|발주 대기 중인 자재가|반입 대기 중인 자재가|반입이 지연된 자재가|오늘 시작할 항목이|현재 진행 중인 항목이|내일 예정된 항목이|시작이 지연된 항목이) 없습니다\./;
    const scheduleUrl = '../gongjeong/index.html';
    function updatePresentation() {
        const grid = modal.querySelector('.briefing-grid');
        if (!grid) return;
        const presenting = modal.classList.contains('briefing-presentation');
        for (const column of grid.querySelectorAll('.briefing-column')) {
            const sections = [...column.querySelectorAll('.briefing-section')];
            for (const section of sections) {
                const body = section.querySelector('.brief-list-container');
                const text = body?.textContent.trim() ?? '';
                section.hidden = presenting && (body?.id === 'brief-unacked-list' || !text || empty.test(text));
            }
            column.hidden = presenting && sections.every(section => section.hidden);
        }
        let schedule = modal.querySelector('.briefing-schedule');
        if (presenting && !schedule) {
            schedule = document.createElement('section');
            schedule.className = 'briefing-section briefing-schedule';
            const heading = document.createElement('div');
            heading.className = 'briefing-schedule-heading';
            const title = document.createElement('h3');
            title.textContent = '공정관리';
            const link = document.createElement('a');
            link.href = scheduleUrl;
            link.target = '_blank';
            link.rel = 'noopener';
            link.textContent = '전체 공정표 열기';
            const controls = document.createElement('div');
            controls.style.cssText = 'display:flex;align-items:center;flex-wrap:wrap;gap:8px';
            const frame = document.createElement('iframe');
            frame.title = '공정관리 공정표 · 오늘부터 7일';
            frame.src = scheduleUrl + '?view=briefing&layout=fixed-dates&v=shared-areas';
            const scroll = document.createElement('button');
            scroll.type = 'button';
            const label = '자동 스크롤';
            scroll.textContent = label + ' 꺼짐';
            scroll.setAttribute('aria-pressed', 'false');
            const speedLabel = document.createElement('label');
            speedLabel.textContent = '스크롤 속도 ';
            const speed = document.createElement('select');
            for (const [step, name] of [[1, '느리게'], [2, '보통'], [4, '빠르게']]) {
                speed.add(new Option(name, String(step), step === 2, step === 2));
            }
            speedLabel.append(speed);
            const scrollUp = document.createElement('button');
            scrollUp.type = 'button';
            scrollUp.textContent = '↑';
            scrollUp.setAttribute('aria-label', '공정표 위로 스크롤');
            const scrollDown = document.createElement('button');
            scrollDown.type = 'button';
            scrollDown.textContent = '↓';
            scrollDown.setAttribute('aria-label', '공정표 아래로 스크롤');
            const scrollPage = direction => {
                const target = frame.contentDocument?.querySelector('#planner-panel > .scroll');
                if (target) target.scrollTop += direction * Math.max(100, Math.floor(target.clientHeight * 0.8));
            };
            scrollUp.addEventListener('click', () => scrollPage(-1));
            scrollDown.addEventListener('click', () => scrollPage(1));
            controls.append(scrollUp, scrollDown, scroll, speedLabel, link);
            heading.append(title, controls);
            let enabled = false;
            let timer;
            let bottomSince = 0;
            let paused = false;
            frame.addEventListener('pointerenter', () => { paused = true; });
            frame.addEventListener('pointerleave', () => { paused = false; });
            scroll.addEventListener('click', () => {
                enabled = !enabled;
                scroll.setAttribute('aria-pressed', String(enabled));
                scroll.textContent = label + (enabled ? ' 켜짐' : ' 꺼짐');
                window.clearInterval(timer);
                bottomSince = 0;
                if (!enabled) return;
                timer = window.setInterval(() => {
                    if (paused || document.hidden || !frame.getClientRects().length) {
                        bottomSince = 0;
                        return;
                    }
                    const target = frame.contentDocument?.querySelector('#planner-panel > .scroll');
                    const limit = target ? target.scrollHeight - target.clientHeight : 0;
                    if (limit < 1) return;
                    if (target.scrollTop < limit - 1) {
                        bottomSince = 0;
                        target.scrollTop += Number(speed.value);
                    } else {
                        bottomSince ||= Date.now();
                        if (Date.now() - bottomSince >= 2500) target.scrollTop = 0;
                    }
                }, 45);
            });
            schedule.append(heading, frame);
            const layout = document.createElement('div');
            layout.className = 'briefing-split';
            const field = document.createElement('section');
            field.className = 'briefing-field';
            const fieldHeading = document.createElement('h3');
            fieldHeading.className = 'briefing-field-heading';
            fieldHeading.textContent = '현장관리';
            grid.before(layout);
            field.append(fieldHeading, grid);
            layout.append(schedule, field);
        }
        if (schedule) schedule.hidden = !presenting;
    }
    new MutationObserver(updatePresentation).observe(modal, {
        attributes: true,
        attributeFilter: ['class'],
        childList: true,
        subtree: true
    });
})();
