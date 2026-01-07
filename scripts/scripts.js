
    const grid = document.getElementById('grid');
    const viewDateInput = document.getElementById('viewDate');
    viewDateInput.valueAsDate = new Date();

    // Danh sách 13 tiết chuẩn
    const periods = [
      { id: 1, t: '7:00 - 7:50' }, { id: 2, t: '7:50 - 8:40' }, { id: 3, t: '8:50 - 9:40' }, { id: 4, t: '9:50 - 10:40' }, { id: 5, t: '10:40 - 11:30' },
      { id: 6, t: '13:00 - 13:50' }, { id: 7, t: '13:50 - 14:40' }, { id: 8, t: '14:50 - 15:40' }, { id: 9, t: '15:50 - 16:40' }, { id: 10, t: '16:40 - 17:30' },
      { id: 11, t: '18:30 - 19:20' }, { id: 12, t: '19:20 - 20:10' }, { id: 13, t: '20:20 - 21:10' }
    ];

    // --- TẠO MÀU NGẪU NHIÊN (VÔ TẬN) ---
    // Hàm này tạo ra màu HSL ngẫu nhiên với độ sáng và bão hòa cố định để đảm bảo màu luôn đẹp và dịu mắt.
    function generatePastelColor() {
      // Hue (Màu sắc): 0-360 (toàn bộ vòng tròn màu)
      const h = Math.floor(Math.random() * 360);
      // Saturation (Độ bão hòa): 70-90% (Màu tươi)
      const s = Math.floor(Math.random() * 20) + 70;
      // Lightness (Độ sáng): 80-90% (Nền sáng để chữ đen dễ đọc)
      const l = Math.floor(Math.random() * 10) + 80;
      return `hsl(${h}, ${s}%, ${l}%)`;
    }

    // --- HÀM KHỞI TẠO LƯỚI ---
    function init() {
      grid.innerHTML = '';
      // Góc
      let corner = document.createElement('div');
      corner.className = 'cell header';
      corner.innerHTML = '<i class="fa-solid fa-calendar-days" style="opacity:0.5"></i>';
      grid.appendChild(corner);

      // Header Thứ
      ['THỨ 2', 'THỨ 3', 'THỨ 4', 'THỨ 5', 'THỨ 6', 'THỨ 7', 'CN'].forEach(d => {
        let el = document.createElement('div');
        el.className = 'cell header'; el.innerText = d;
        grid.appendChild(el);
      });

      // Các dòng Tiết
      periods.forEach(p => {
        let timeCol = document.createElement('div');
        timeCol.className = 'cell time-col';
        timeCol.innerHTML = `<span class="tiet-label">${p.id}</span><span class="time-pill">${p.t}</span>`;
        timeCol.style.gridRow = p.id + 1;
        timeCol.style.gridColumn = 1;
        grid.appendChild(timeCol);

        for (let i = 0; i < 7; i++) {
          let empty = document.createElement('div');
          empty.className = `cell empty ${p.id > 10 ? 'evening' : ''}`; // Thêm class tối cho tiết > 10
          empty.style.gridRow = p.id + 1;
          empty.style.gridColumn = i + 2;
          grid.appendChild(empty);
        }
      });
    }

    // --- HÀM HIỂN THỊ DỮ LIỆU ---
    function render() {
      init();
      const data = JSON.parse(localStorage.getItem('my_schedule_db')) || [];
      const viewTime = new Date(viewDateInput.value).getTime();

      data.forEach(item => {
        let show = true;
        // Logic kiểm tra ngày bắt đầu (Giả định học kỳ 15 tuần)
        if (item.startDay) {
          const startT = new Date(item.startDay).getTime();
          const endT = startT + (105 * 24 * 60 * 60 * 1000);
          if (viewTime < startT - 86400000 || viewTime > endT) show = false;
        }
        if (show) drawCard(item);
      });
    }

    // --- HÀM VẼ THẺ MÔN HỌC ---
    function drawCard(item) {
      let el = document.createElement('div');
      el.className = 'subject';
      el.dataset.id = item.id;
      // Áp dụng màu đã lưu
      el.style.backgroundColor = item.color;
      el.style.gridColumn = item.day;
      el.style.gridRow = `${item.start + 1} / span ${item.dur}`;

      let dStr = '';
      if (item.startDay) {
        let d = new Date(item.startDay);
        dStr = `${d.getDate()}/${d.getMonth() + 1}`;
      }

      el.innerHTML = `
                <div class="sub-name">${item.name}</div>
                <div class="sub-meta">
                    ${item.room ? `<span class="meta-tag"><i class="fa-solid fa-location-dot"></i> ${item.room}</span>` : ''}
                    ${dStr ? `<span class="meta-tag" style="background:rgba(0,0,0,0.05)"><i class="fa-regular fa-calendar"></i> ${dStr}</span>` : ''}
                </div>
                <div class="delete-btn" onclick="del(${item.id})"><i class="fa-solid fa-xmark"></i></div>
            `;
      grid.appendChild(el);
    }

    // --- CÁC HÀM CHỨC NĂNG ---
    function add() {
      let name = document.getElementById('name').value;
      let room = document.getElementById('room').value;
      let day = parseInt(document.getElementById('day').value);
      let start = parseInt(document.getElementById('start').value);
      let dur = parseInt(document.getElementById('dur').value);
      let startDay = document.getElementById('startDate').value;

      if (!name || !start || !dur) { alert('Vui lòng nhập tên môn, tiết bắt đầu và số tiết!'); return; }
      if (start + dur - 1 > 13) { alert('Lỗi: Thời gian học vượt quá tiết 13!'); return; }

      let newItem = {
        id: Date.now(), name, room, day, start, dur, startDay,
        // SỬ DỤNG HÀM SINH MÀU MỚI TẠI ĐÂY
        color: generatePastelColor()
      };

      let data = JSON.parse(localStorage.getItem('my_schedule_db')) || [];
      data.push(newItem);
      localStorage.setItem('my_schedule_db', JSON.stringify(data));

      if (startDay) {
        viewDateInput.value = startDay;
      }
      render();
      // Reset nhanh tên môn
      document.getElementById('name').value = '';
      document.getElementById('name').focus();
    }

    function del(id) {
      if (confirm('Bạn có chắc muốn xoá môn này?')) {
        let data = JSON.parse(localStorage.getItem('my_schedule_db')) || [];
        data = data.filter(e => e.id !== id);
        localStorage.setItem('my_schedule_db', JSON.stringify(data));
        render();
      }
    }

    function wipe() {
      if (confirm('CẢNH BÁO NGHIÊM TRỌNG:\nHành động này sẽ xoá sạch toàn bộ lịch sử dụng trên trình duyệt này.\nBạn có chắc chắn không?')) {
        localStorage.removeItem('my_schedule_db');
        render();
      }
    }

    function changeWeek(d) {
      let date = new Date(viewDateInput.value);
      date.setDate(date.getDate() + d);
      viewDateInput.valueAsDate = date;
      render();
    }

    function shot() {
      let area = document.getElementById('capture');
      // Tạm ẩn bóng và bo góc để ảnh chụp nét hơn
      let originalShadow = area.style.boxShadow;
      let originalRadius = area.style.borderRadius;
      area.style.boxShadow = 'none';
      area.style.borderRadius = '0';

      html2canvas(area, { scale: 2, backgroundColor: '#ffffff' }).then(canvas => {
        let a = document.createElement('a');
        a.download = `TKB_${viewDateInput.value}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
        // Khôi phục giao diện
        area.style.boxShadow = originalShadow;
        area.style.borderRadius = originalRadius;
      });
    }

    // Backup & Restore
    function exportData() {
      const data = localStorage.getItem('my_schedule_db');
      if (!data || data === '[]') { alert('Chưa có dữ liệu để sao lưu!'); return; }
      const blob = new Blob([data], { type: "application/json" });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = "tkb_backup.json";
      a.click();
    }

    function importData(input) {
      const file = input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (e) {
        try {
          JSON.parse(e.target.result);
          localStorage.setItem('my_schedule_db', e.target.result);
          alert("Đã khôi phục dữ liệu thành công!");
          render();
        } catch (err) { alert("File lỗi! Không đúng định dạng."); }
      };
      reader.readAsText(file);
      input.value = '';
    }

    // Chạy lần đầu
    render();