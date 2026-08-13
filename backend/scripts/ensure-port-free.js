import net from 'node:net';

const port = Number(process.env.PORT || 5000);

const checkPort = () =>
  new Promise((resolve, reject) => {
    const tester = net.createServer();

    tester.once('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        reject(new Error(`Port ${port} is already in use. Stop the running server or change PORT in .env.\nExample on Windows: taskkill /PID <PID> /F`));
        return;
      }

      reject(error);
    });

    tester.once('listening', () => {
      tester.close(() => resolve());
    });

    tester.listen(port, '0.0.0.0');
  });

checkPort()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
