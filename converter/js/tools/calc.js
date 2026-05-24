/* 
 * OmniTool Pro - Calculator Tools Module
 * High-performance client-side formulas with reactive Chart.js visual render engines.
 */

const CalcTools = {
  title: "Calculator Grid",
  description: "Calculate mortgage EMIs, investment wealth, age differences, metric conversions, and GST ratios in real-time.",
  
  tools: {
    "calc-emi": {
      name: "EMI & Loan Calculator",
      icon: "dollar-sign",
      description: "Analyze monthly repayments, interest weightings, and amortization splits.",
      render: () => `
        <div class="calc-tool-container" style="display:grid; grid-template-columns: 1fr 1.2fr; gap:32px;">
          <div class="glass-card" style="padding:24px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:16px;">
            <h4>Mortgage Details</h4>
            <div>
              <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom:8px;">Loan Principal</label>
              <input type="number" id="emi-principal" value="100000" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
            </div>
            <div>
              <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom:8px;">Annual Interest Rate (%)</label>
              <input type="number" id="emi-interest" value="7.5" step="0.1" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
            </div>
            <div>
              <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom:8px;">Loan Tenure (Years)</label>
              <input type="number" id="emi-tenure" value="15" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
            </div>
          </div>
          
          <div class="glass-card" style="padding:24px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:20px; align-items:center;">
            <h4>Payment Breakdown</h4>
            
            <div style="display:flex; justify-content:space-around; width:100%; text-align:center;">
              <div>
                <div style="font-size:0.8rem; color:var(--text-secondary-hsl);">Monthly EMI</div>
                <div id="emi-result-monthly" style="font-size:1.6rem; font-weight:800; color:hsl(var(--primary-hsl));">$0.00</div>
              </div>
              <div>
                <div style="font-size:0.8rem; color:var(--text-secondary-hsl);">Total Interest</div>
                <div id="emi-result-interest" style="font-size:1.6rem; font-weight:800; color:hsl(var(--text-primary-hsl));">$0.00</div>
              </div>
            </div>
            
            <div style="width:180px; height:180px; position:relative;">
              <canvas id="emi-chart"></canvas>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const principalInput = document.getElementById("emi-principal");
        const interestInput = document.getElementById("emi-interest");
        const tenureInput = document.getElementById("emi-tenure");
        const monthlyText = document.getElementById("emi-result-monthly");
        const interestText = document.getElementById("emi-result-interest");
        
        let emiChart = null;

        function runCalculation() {
          const P = parseFloat(principalInput.value) || 0;
          const r = (parseFloat(interestInput.value) || 0) / 12 / 100;
          const n = (parseFloat(tenureInput.value) || 0) * 12;

          if (P <= 0 || r <= 0 || n <= 0) {
            monthlyText.innerText = "$0.00";
            interestText.innerText = "$0.00";
            return;
          }

          // Formula: EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
          const emi = P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
          const totalRepayment = emi * n;
          const totalInterest = totalRepayment - P;

          monthlyText.innerText = `$${emi.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
          interestText.innerText = `$${totalInterest.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

          // Render Chart.js
          const ctx = document.getElementById("emi-chart").getContext("2d");
          if (emiChart) emiChart.destroy();
          
          emiChart = new Chart(ctx, {
            type: "doughnut",
            data: {
              labels: ["Principal", "Interest"],
              datasets: [{
                data: [P, totalInterest],
                backgroundColor: ["#6366f1", "#a78bfa"],
                borderWidth: 0
              }]
            },
            options: {
              responsive: true,
              plugins: { legend: { display: false } },
              cutout: "70%"
            }
          });
        }

        principalInput.oninput = runCalculation;
        interestInput.oninput = runCalculation;
        tenureInput.oninput = runCalculation;
        
        runCalculation();
      }
    },

    "calc-sip": {
      name: "SIP Wealth Calculator",
      icon: "trending-up",
      description: "Estimate returns, investments and future compound values of mutual fund SIP portfolios.",
      render: () => `
        <div class="calc-tool-container" style="display:grid; grid-template-columns: 1fr 1.2fr; gap:32px;">
          <div class="glass-card" style="padding:24px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:16px;">
            <h4>Investment Config</h4>
            <div>
              <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom:8px;">Monthly Contribution ($)</label>
              <input type="number" id="sip-monthly" value="500" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
            </div>
            <div>
              <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom:8px;">Expected Return Rate (% p.a.)</label>
              <input type="number" id="sip-return" value="12" step="0.5" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
            </div>
            <div>
              <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom:8px;">Duration (Years)</label>
              <input type="number" id="sip-years" value="10" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
            </div>
          </div>
          
          <div class="glass-card" style="padding:24px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:20px; align-items:center;">
            <h4>Compound Estimates</h4>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; width:100%; text-align:center;">
              <div>
                <div style="font-size:0.75rem; color:var(--text-secondary-hsl);">Invested Amount</div>
                <div id="sip-result-invested" style="font-size:1.3rem; font-weight:700; color:var(--text-primary-hsl);">$0</div>
              </div>
              <div>
                <div style="font-size:0.75rem; color:var(--text-secondary-hsl);">Est. Wealth Gained</div>
                <div id="sip-result-gained" style="font-size:1.3rem; font-weight:700; color:hsl(var(--success-hsl));">$0</div>
              </div>
            </div>
            
            <div style="font-size:0.85rem; text-align:center;">
              <span style="color:var(--text-secondary-hsl);">Total Portfolio Value: </span>
              <strong id="sip-result-total" style="font-size:1.5rem; color:hsl(var(--primary-hsl)); font-weight:800; display:block; margin-top:4px;">$0</strong>
            </div>

            <div style="width:180px; height:180px; position:relative;">
              <canvas id="sip-chart"></canvas>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const monthlyInput = document.getElementById("sip-monthly");
        const returnInput = document.getElementById("sip-return");
        const yearsInput = document.getElementById("sip-years");
        
        const investedText = document.getElementById("sip-result-invested");
        const gainedText = document.getElementById("sip-result-gained");
        const totalText = document.getElementById("sip-result-total");
        
        let sipChart = null;

        function runSIP() {
          const M = parseFloat(monthlyInput.value) || 0;
          const i = (parseFloat(returnInput.value) || 0) / 12 / 100;
          const n = (parseFloat(yearsInput.value) || 0) * 12;

          if (M <= 0 || i <= 0 || n <= 0) return;

          // SIP Future Value formula: FV = M * [(1 + i)^n - 1] * (1 + i) / i
          const totalInvested = M * n;
          const futureValue = M * ((Math.pow(1 + i, n) - 1) * (1 + i)) / i;
          const estGains = futureValue - totalInvested;

          investedText.innerText = `$${totalInvested.toLocaleString()}`;
          gainedText.innerText = `$${Math.round(estGains).toLocaleString()}`;
          totalText.innerText = `$${Math.round(futureValue).toLocaleString()}`;

          // Draw Chart
          const ctx = document.getElementById("sip-chart").getContext("2d");
          if (sipChart) sipChart.destroy();
          
          sipChart = new Chart(ctx, {
            type: "doughnut",
            data: {
              labels: ["Invested", "Wealth Gained"],
              datasets: [{
                data: [totalInvested, estGains],
                backgroundColor: ["#8b5cf6", "#10b981"],
                borderWidth: 0
              }]
            },
            options: {
              responsive: true,
              plugins: { legend: { display: false } },
              cutout: "70%"
            }
          });
        }

        monthlyInput.oninput = runSIP;
        returnInput.oninput = runSIP;
        yearsInput.oninput = runSIP;
        
        runSIP();
      }
    },

    "calc-bmi": {
      name: "BMI Calculator",
      icon: "user",
      description: "Quick calculations of Body Mass Index, health brackets, and recommendations.",
      render: () => `
        <div class="calc-tool-container" style="max-width:550px; margin:0 auto;">
          <div class="glass-card" style="padding:24px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:20px;">
            <h4>Body Metrics</h4>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
              <div>
                <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom:8px;">Weight (kg)</label>
                <input type="number" id="bmi-weight" value="70" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
              </div>
              <div>
                <label style="display:block; font-size:0.85rem; font-weight:600; margin-bottom:8px;">Height (cm)</label>
                <input type="number" id="bmi-height" value="175" style="width:100%; padding:10px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg);">
              </div>
            </div>
            
            <div style="text-align:center; padding:20px; border-radius:var(--border-radius-sm); background:hsl(var(--bg-primary-hsl)); border:1px solid var(--border-hsl);">
              <div style="font-size:0.8rem; color:var(--text-secondary-hsl); text-transform:uppercase; letter-spacing:0.5px;">Your BMI Score</div>
              <div id="bmi-score" style="font-size:2.8rem; font-weight:800; color:hsl(var(--primary-hsl)); margin:4px 0;">22.9</div>
              <div id="bmi-bracket" style="font-weight:700; color:#10b981; font-size:1.1rem;">Normal Weight</div>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const weightInput = document.getElementById("bmi-weight");
        const heightInput = document.getElementById("bmi-height");
        const scoreText = document.getElementById("bmi-score");
        const bracketText = document.getElementById("bmi-bracket");

        function runBMI() {
          const w = parseFloat(weightInput.value) || 0;
          const h = (parseFloat(heightInput.value) || 0) / 100; // cm to m

          if (w <= 0 || h <= 0) return;
          const bmi = w / (h * h);
          scoreText.innerText = bmi.toFixed(1);

          let bracket = "";
          let color = "";
          if (bmi < 18.5) { bracket = "Underweight"; color = "#3b82f6"; }
          else if (bmi < 24.9) { bracket = "Normal Weight"; color = "#10b981"; }
          else if (bmi < 29.9) { bracket = "Overweight"; color = "#f59e0b"; }
          else { bracket = "Obese"; color = "#ef4444"; }

          bracketText.innerText = bracket;
          bracketText.style.color = color;
        }

        weightInput.oninput = runBMI;
        heightInput.oninput = runBMI;
        runBMI();
      }
    },

    "calc-age": {
      name: "Age & Clock Calculator",
      icon: "clock",
      description: "Find the exact difference between your birthday and today in years, days, hours, and seconds.",
      render: () => `
        <div class="calc-tool-container" style="max-width:550px; margin:0 auto;">
          <div class="glass-card" style="padding:24px; border:1px solid var(--border-hsl); display:flex; flex-direction:column; gap:20px;">
            <h4>Enter Date of Birth</h4>
            <input type="date" id="age-birthdate" value="2000-01-01" style="width:100%; padding:12px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:var(--glass-bg); font-family:var(--font-sans);">
            
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; text-align:center;">
              <div style="padding:16px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:hsl(var(--bg-primary-hsl));">
                <span style="font-size:0.8rem; color:var(--text-secondary-hsl);">Years</span>
                <strong id="age-years" style="display:block; font-size:1.6rem; margin-top:4px;">0</strong>
              </div>
              <div style="padding:16px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:hsl(var(--bg-primary-hsl));">
                <span style="font-size:0.8rem; color:var(--text-secondary-hsl);">Months</span>
                <strong id="age-months" style="display:block; font-size:1.6rem; margin-top:4px;">0</strong>
              </div>
              <div style="padding:16px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:hsl(var(--bg-primary-hsl));">
                <span style="font-size:0.8rem; color:var(--text-secondary-hsl);">Days</span>
                <strong id="age-days" style="display:block; font-size:1.6rem; margin-top:4px;">0</strong>
              </div>
              <div style="padding:16px; border:1px solid var(--border-hsl); border-radius:var(--border-radius-sm); background:hsl(var(--bg-primary-hsl));">
                <span style="font-size:0.8rem; color:var(--text-secondary-hsl);">Total Days</span>
                <strong id="age-total-days" style="display:block; font-size:1.2rem; margin-top:8px;">0</strong>
              </div>
            </div>
          </div>
        </div>
      `,
      init: () => {
        const input = document.getElementById("age-birthdate");
        const yearsText = document.getElementById("age-years");
        const monthsText = document.getElementById("age-months");
        const daysText = document.getElementById("age-days");
        const totalDaysText = document.getElementById("age-total-days");

        function runAge() {
          const bdate = new Date(input.value);
          const now = new Date();
          if (isNaN(bdate.getTime())) return;

          let years = now.getFullYear() - bdate.getFullYear();
          let months = now.getMonth() - bdate.getMonth();
          let days = now.getDate() - bdate.getDate();

          if (months < 0 || (months === 0 && days < 0)) {
            years--;
            months += 12;
          }
          if (days < 0) {
            const lastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
            days += lastMonth.getDate();
            months--;
          }

          yearsText.innerText = years;
          monthsText.innerText = months;
          daysText.innerText = days;
          
          const totalMs = now.getTime() - bdate.getTime();
          const totalDays = Math.floor(totalMs / (1000 * 60 * 60 * 24));
          totalDaysText.innerText = totalDays.toLocaleString();
        }

        input.onchange = runAge;
        runAge();
      }
    }
  }
};
