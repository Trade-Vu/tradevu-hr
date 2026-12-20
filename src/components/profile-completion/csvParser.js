/**
 * Expected CSV columns: fullName, email, jobTitle, departmentId, employmentType, hireDate, basicSalary
 * Returns array of parsed employee objects.
 */
export function parseEmployeeCSV(csvText, departments = []) {
  const lines = csvText.trim().split("\n");
  if (lines.length < 2) throw new Error("CSV must have a header row and at least one data row.");
  const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""));
  const required = ["fullName", "email", "jobTitle", "hireDate"];
  const missing = required.filter((r) => !headers.includes(r));
  if (missing.length) throw new Error(`CSV is missing required columns: ${missing.join(", ")}`);
  return lines
    .slice(1)
    .filter((l) => l.trim())
    .map((line) => {
      const values = line.split(",").map((v) => v.trim().replace(/"/g, ""));
      const row = {};
      headers.forEach((h, i) => {
        row[h] = values[i] || "";
      });
      if (!row.fullName || !row.email || !row.jobTitle || !row.hireDate) {
        throw new Error(`Row is missing required fields: ${JSON.stringify(row)}`);
      }

      let departmentId = undefined;
      if (row.department) {
        const match = departments.find(
          (d) =>
            d.name.toLowerCase() === row.department.trim().toLowerCase() ||
            (d.code && d.code.toLowerCase() === row.department.trim().toLowerCase())
        );
        if (match) {
          departmentId = match.id;
        } else {
          throw new Error(
            `Department '${row.department}' not found. Please use an exact existing department name or code.`
          );
        }
      } else if (row.departmentId) {
        departmentId = row.departmentId;
      }

      return {
        fullName: row.fullName,
        email: row.email,
        jobTitle: row.jobTitle,
        departmentId,
        employmentType: row.employmentType || "FULL_TIME",
        hireDate: row.hireDate,
        basicSalary: row.basicSalary ? parseFloat(row.basicSalary) : undefined,
      };
    });
}
