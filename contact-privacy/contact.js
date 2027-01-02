document.getElementById("form").addEventListener("submit", e => {
  e.preventDefault();
  const value = id => document.getElementById(id).value.trim();
  const subject = value("subject");
  const text = `Name: ${value("name")}\nSubject: ${subject}\n\n${value("message")}`;
  if (e.submitter && e.submitter.value === "mail") {
    location.href = `mailto:msh.samrat009@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  } else {
    window.open(`https://wa.me/8801789173349?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }
});
