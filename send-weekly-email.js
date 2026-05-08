#!/usr/bin/env node
/**
 * 经营周报邮件发送脚本
 * 将周报数据渲染为美观的 HTML 邮件发送
 * 用法：node send-weekly-email.js
 */
import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const account = process.env.QQ_EMAIL_ACCOUNT;
const authCode = process.env.QQ_EMAIL_AUTH_CODE;

if (!account || !authCode) {
  console.error('请设置环境变量 QQ_EMAIL_ACCOUNT 和 QQ_EMAIL_AUTH_CODE');
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  host: 'smtp.qq.com',
  port: 465,
  secure: true,
  auth: { user: account, pass: authCode },
});

// 从命令行参数或默认读取周报数据
const reportDataPath = process.argv[2] || path.join(__dirname, 'current-week.json');
const reportData = JSON.parse(fs.readFileSync(reportDataPath, 'utf8'));

function generateEmailHTML(data) {
  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f5f7fa;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;margin-top:20px;margin-bottom:20px;box-shadow:0 2px 12px rgba(0,0,0,0.06);">
  <!-- Header -->
  <tr>
    <td style="background:linear-gradient(135deg,#1a1a2e 0%,#0f3460 100%);padding:32px 24px;text-align:center;">
      <h1 style="color:#ffffff;font-size:20px;margin:0 0 6px;">微信支付 · 医疗行业经营周报</h1>
      <p style="color:rgba(255,255,255,0.7);font-size:13px;margin:0;">${data.week} · ${data.period} · ${data.date}</p>
    </td>
  </tr>
  
  <!-- Status Badge -->
  <tr>
    <td style="padding:20px 24px 0;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:${data.statusColor === '#FA5151' ? '#fef2f2' : data.statusColor === '#07C160' ? '#f0fdf4' : '#fffbeb'};border-radius:10px;padding:16px 20px;">
        <tr>
          <td>
            <span style="display:inline-block;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:700;color:#fff;background:${data.statusColor};margin-bottom:6px;">本周总评</span>
            <p style="font-size:18px;font-weight:700;color:${data.statusColor};margin:8px 0 0;">${data.status}</p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
  
  <!-- Verdict -->
  <tr>
    <td style="padding:20px 24px;">
      <p style="font-size:14px;line-height:1.8;color:#333;margin:0;padding:16px;background:#f8fffe;border-left:3px solid #07C160;border-radius:0 8px 8px 0;">${data.verdict}</p>
    </td>
  </tr>
  
  <!-- Core Changes -->
  <tr>
    <td style="padding:0 24px 16px;">
      <h2 style="font-size:15px;color:#1a1a1a;margin:0 0 14px;padding-left:10px;border-left:3px solid #07C160;">核心变化 TOP ${data.changes.length}</h2>
      ${data.changes.map((c, i) => `
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:10px;border:1px solid #e8e8e8;border-radius:8px;overflow:hidden;">
        <tr>
          <td style="padding:14px 16px;">
            <p style="margin:0 0 6px;font-size:14px;font-weight:600;color:#1a1a1a;">
              <span style="display:inline-block;width:22px;height:22px;border-radius:50%;background:#07C160;color:#fff;text-align:center;line-height:22px;font-size:12px;margin-right:8px;">${i+1}</span>
              ${c.title}
            </p>
            <p style="margin:0;font-size:12px;color:#666;line-height:1.6;">${c.fact}</p>
            <p style="margin:8px 0 0;font-size:11px;">
              <span style="display:inline-block;padding:2px 6px;border-radius:4px;background:${c.impact==='正向'?'#e6f9ee':'#fde8e8'};color:${c.impact==='正向'?'#059B4B':'#d32f2f'};margin-right:6px;">${c.impact}</span>
              <span style="color:#999;">${c.okr} · ${c.lever} · ${c.cycle}</span>
            </p>
          </td>
        </tr>
      </table>
      `).join('')}
    </td>
  </tr>
  
  <!-- Risks -->
  <tr>
    <td style="padding:0 24px 16px;">
      <h2 style="font-size:15px;color:#1a1a1a;margin:0 0 14px;padding-left:10px;border-left:3px solid #FA5151;">风险预警 TOP 3</h2>
      ${data.risks.map(r => `
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:10px;border-left:3px solid ${r.level==='P1'?'#FA5151':'#FFC300'};border-radius:0 8px 8px 0;background:#fafafa;">
        <tr>
          <td style="padding:12px 16px;">
            <p style="margin:0 0 4px;font-size:13px;font-weight:600;">
              <span style="display:inline-block;padding:2px 6px;border-radius:3px;font-size:10px;color:#fff;background:${r.level==='P1'?'#FA5151':'#FFC300'};margin-right:6px;">${r.level}</span>
              ${r.title}
            </p>
            <p style="margin:0 0 6px;font-size:12px;color:#666;">${r.desc}</p>
            <p style="margin:0;font-size:12px;color:#059B4B;font-weight:500;">▶ ${r.action}</p>
          </td>
        </tr>
      </table>
      `).join('')}
    </td>
  </tr>
  
  <!-- Next Week Actions -->
  <tr>
    <td style="padding:0 24px 16px;">
      <h2 style="font-size:15px;color:#1a1a1a;margin:0 0 14px;padding-left:10px;border-left:3px solid #10AEFF;">下周必须推进</h2>
      ${data.actions.map(a => `
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:8px;">
        <tr>
          <td width="36" valign="top" style="padding-right:10px;">
            <span style="display:inline-block;width:32px;height:20px;border-radius:3px;background:${a.priority==='P0'?'#FA5151':'#10AEFF'};color:#fff;text-align:center;line-height:20px;font-size:10px;font-weight:700;">${a.priority}</span>
          </td>
          <td>
            <p style="margin:0;font-size:13px;font-weight:600;color:#1a1a1a;">${a.title}</p>
            <p style="margin:2px 0 0;font-size:11px;color:#999;">${a.owner} · ${a.okr}</p>
          </td>
        </tr>
      </table>
      `).join('')}
    </td>
  </tr>

  <!-- CTA -->
  <tr>
    <td style="padding:20px 24px;text-align:center;">
      <a href="${data.reportUrl || '#'}" style="display:inline-block;padding:12px 32px;background:#07C160;color:#fff;border-radius:8px;text-decoration:none;font-size:14px;font-weight:600;">查看完整周报 →</a>
      <p style="margin:10px 0 0;font-size:11px;color:#999;">支持历史周报回溯查询</p>
    </td>
  </tr>
  
  <!-- Footer -->
  <tr>
    <td style="padding:16px 24px;background:#f8f9fa;text-align:center;">
      <p style="margin:0;font-size:11px;color:#999;">微信支付医疗健康行业经营分析 Agent · 自动生成 · 服务于 2026H1 OKR 推进</p>
    </td>
  </tr>
</table>
</body>
</html>`;
}

async function main() {
  const html = generateEmailHTML(reportData);
  
  const info = await transporter.sendMail({
    from: `"微信支付医疗行业Agent" <${account}>`,
    to: reportData.recipients || 'yuxiwang@tencent.com',
    subject: `【经营周报】${reportData.week}（${reportData.period}）· ${reportData.status}`,
    html: html,
  });
  
  console.log('邮件已发送:', info.messageId);
}

main().catch(console.error);
