const app = require('./app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🐼 NihongoStudy Backend đang chạy tại http://localhost:${PORT}`);
});
