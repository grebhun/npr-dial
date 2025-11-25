let port;
let reader;
let onDataReceived = null;

async function connect(callback) {
  try {
    onDataReceived = callback;
    
    port = await navigator.serial.requestPort();
    await port.open({ baudRate: 9600 });
    
    document.getElementById('status').textContent = 'Connected';
    document.getElementById('connectBtn').disabled = true;
    document.getElementById('disconnectBtn').disabled = false;
    
    reader = port.readable.getReader();
    
    let buffer = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      
      const text = new TextDecoder().decode(value);
      buffer += text;
      
      const lines = buffer.split('\n');
      buffer = lines.pop();
      
      lines.forEach(line => {
        line = line.trim();
        if (line && onDataReceived) {
          try {
            const data = JSON.parse(line);
            onDataReceived(data);
          } catch (e) {
            onDataReceived({ raw: line });
          }
        }
      });
    }
  } catch (error) {
    console.error('Connection error:', error);
    document.getElementById('status').textContent = 'Error: ' + error.message;
    document.getElementById('connectBtn').disabled = false;
    document.getElementById('disconnectBtn').disabled = true;
  }
}

async function disconnect() {
  try {
    if (reader) {
      await reader.cancel();
      reader.releaseLock();
    }
    if (port) {
      await port.close();
    }
    
    document.getElementById('status').textContent = 'Disconnected';
    document.getElementById('connectBtn').disabled = false;
    document.getElementById('disconnectBtn').disabled = true;
    document.getElementById('value').textContent = '--';
  } catch (error) {
    console.error('Disconnect error:', error);
  }
}

// Wait for DOM to be fully loaded before attaching event listeners
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('connectBtn').addEventListener('click', () => {
    connect((data) => {
        console.log(data);
      if (data.potentiometer1 !== undefined && data.potentiometer2 !== undefined && data.potentiometer3 !== undefined) {
        console.log(data);
        document.getElementById('value1').textContent = data.potentiometer1;
        document.getElementById('value2').textContent = data.potentiometer2;
        document.getElementById('value3').textContent = data.potentiometer3;
      }
    });
  });

  document.getElementById('disconnectBtn').addEventListener('click', disconnect);
});