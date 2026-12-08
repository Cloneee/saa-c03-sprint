# Ngày 01 — AWS Fundamentals + IAM Core

> **Timebox: 30 phút.** Hãy bấm đồng hồ. Không đi lan sang nhánh phụ — ghi những điều chưa rõ vào mục Parking Lot ở cuối trang rồi đi tiếp.
>
> **Các domain của bài thi được bao phủ:** Domain 1 — Design Secure Architectures (30%), kèm phần từ vựng hỗ trợ của Domain 2 (Resilient).
> **Ghi chú nguồn:** [`01-AWS-Fundamentals/`](../01-AWS-Fundamentals/) · [`02-IAM/`](../02-IAM/)
>
> **Nếu bạn đã từng xây dựng hệ thống trên AWS:** Block A phần lớn là từ vựng bạn dùng hằng tuần — đọc nhanh
> trong 3 phút, nhưng đừng bỏ qua hai dòng về việc **management account không bị SCP áp dụng**
> và **thứ tự chọn Region**, vì cả hai đều xuất hiện dưới dạng distractor. Hãy dồn
> thời gian dư vào Block C. Rủi ro của bạn ở Ngày 1 không phải là khái niệm; mà là trả lời theo cách
> bạn sẽ tự xây dựng thay vì theo đúng ràng buộc mà câu hỏi nêu ra.

---

## 0–3 phút · Objectives

Đến phút thứ 30, bạn phải trả lời được những câu sau mà không cần xem lại:

1. Vì sao "multi-AZ" bảo vệ bạn nhưng "multi-Edge-Location" thì không?
2. Theo Shared Responsibility Model, ai patch guest OS trên một EC2 instance?
3. Một IAM policy cho phép `s3:*` và một SCP ở OU cha từ chối `s3:DeleteObject`. Kết quả là gì?
4. Một EC2 instance cần đọc dữ liệu từ S3. Vì sao instance role là đáp án đúng và access key là đáp án sai?
5. Pillar nào của Well-Architected phụ trách "recover from failure"?

Chỉ làm bài test (`templates/day-01-test.html`) **sau khi** đã học xong tài liệu này.

---

## 3–12 phút · Block A — Global Infrastructure & Account Structure

### Core Concept

AWS bán cho bạn năng lực hạ tầng nằm trong một **hệ thống phân cấp các failure domain**. Gần như mọi câu hỏi về khả năng chịu lỗi trong bài thi thực chất đang hỏi: *thiết kế này sống sót qua failure domain nào?*

| Tầng | Là gì | Sống sót qua | Tín hiệu trong đề thi |
|---|---|---|---|
| **Region** | Khu vực địa lý (30+ trên toàn cầu) | Sự cố toàn Region — chỉ khi bạn triển khai ở 2+ Region | "disaster recovery", "data residency", "compliance" |
| **Availability Zone** | 2–6 AZ mỗi Region, các data center tách biệt về mặt vật lý, liên kết độ trễ thấp giữa chúng | **Sự cố một data center** | "highest availability", "fault tolerant", "an entire data center fails" |
| **Edge Location** | 400+ PoP cho CloudFront / Route 53 | Không gì cả — đây là cache, không phải compute | "global users", "static content latency" |

**Mặc định quan trọng cho bài thi**

- Dữ liệu **nằm lại trong Region** bạn đặt nó. Không có gì tự replicate cross-Region trừ khi bạn cấu hình.
- IAM, Route 53, CloudFront và Organizations là **global**; gần như mọi thứ khác đều theo Region.
- Chọn Region theo thứ tự: compliance / data residency → độ trễ tới người dùng → service có sẵn hay không → giá. Đúng theo thứ tự đó.

### Account structure

- **Root user** = email + mật khẩu. Có những quyền mà không IAM policy nào lấy đi được. Bật MFA, lưu credential offline, **không bao giờ dùng cho công việc hằng ngày**.
- **AWS Organizations** — consolidated billing (chiết khấu theo khối lượng, cộng với việc chia sẻ Reserved Instance / Savings Plan giữa các account) và **SCP**.
  - **Management account trả hóa đơn và KHÔNG bị SCP ảnh hưởng.** Một distractor rất được yêu thích.
  - OU lồng nhau tối đa 5 cấp.
- **Control Tower** = Organizations cộng với một bộ thiết lập multi-account có định hướng sẵn (landing zone, guardrail, Account Factory). Chọn nó khi đề nói "dựng một môi trường multi-account mới có governance" — không phải khi đề nói "hạn chế quyền".
- **RAM (Resource Access Manager)** = chia sẻ tài nguyên thật (subnet, Transit Gateway, cấu hình License Manager) giữa các account.

### Well-Architected — 6 pillars

Operational Excellence · **Security** · **Reliability** · Performance Efficiency · **Cost Optimization** · Sustainability

Ánh xạ từ khóa của câu hỏi sang pillar và đáp án thường tự lộ ra: *"recover from failure"* → Reliability. *"right resources for the workload"* → Performance Efficiency. *"avoid unnecessary cost"* → Cost Optimization.

### Shared Responsibility Model

- **AWS — bảo mật CỦA cloud:** cơ sở vật chất, phần cứng, hypervisor, hạ tầng của các managed service.
- **Bạn — bảo mật TRONG cloud:** dữ liệu của bạn và việc phân loại nó, cấu hình IAM, lựa chọn mã hóa, **patch guest OS**, security group / NACL, mã ứng dụng.
- Ranh giới dịch chuyển theo mô hình service: với EC2 **bạn** patch OS; với RDS thì AWS patch engine nhưng **bạn** vẫn sở hữu database user, thiết lập mã hóa và vị trí mạng; với S3 / Lambda bạn chỉ sở hữu dữ liệu và quyền.

---

## 12–22 phút · Block B — IAM Core

### Core Concept

IAM trả lời hai câu hỏi riêng biệt: **authentication** (bạn là ai — user, role) và **authorization** (bạn được làm gì — policy). IAM **miễn phí** và **global**. Không có gì được phép theo mặc định; trạng thái nền là *implicit deny*.

### The three entities

| Entity | Credential | Dùng khi |
|---|---|---|
| **User** | Mật khẩu console và/hoặc access key (**tối đa 2 mỗi user**) | Một người vận hành có tên, tồn tại lâu dài, hoặc một ứng dụng cũ không thể assume role |
| **Group** | Không có — chỉ là một hộp chứa quyền | Gán quyền cho một nhóm người. **Group không lồng nhau được.** |
| **Role** | Credential **tạm thời** qua `AssumeRole` (STS) — không mật khẩu, không access key | Workload (EC2, Lambda), truy cập cross-account, con người được federate. **Đáp án đúng theo mặc định.** |

Các giới hạn cần nhớ: 5.000 user mỗi account · một user thuộc tối đa 10 group · 10 managed policy mỗi user/group/role · inline policy 2 KB, managed policy 6 KB.

### Policy anatomy

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::my-bucket/*",
    "Condition": {}
  }]
}
```

**Các loại** policy: AWS managed (AWS bảo trì, bạn không sửa được) · Customer managed (của bạn, tái sử dụng được, có version) · Inline (gắn chặt 1:1 vào một entity, bị xóa cùng nó).

### Evaluation logic — hãy học thuộc

```text
Explicit DENY           ->  luôn luôn thắng, hết chuyện
không tìm thấy Allow    ->  implicit deny (bị từ chối)
Explicit ALLOW          ->  được phép, chỉ khi không có gì ở trên từ chối nó
```

Và **SCP là một ceiling, không phải là sự cấp quyền.** Một hành động chỉ được phép nếu nó được identity policy cho phép **VÀ** được mọi SCP trong chuỗi OU cho phép **VÀ** nằm trong mọi permissions boundary **VÀ** (với trường hợp cross-account) được resource policy cho phép. Một SCP có thể khóa cả administrator của account ra ngoài; nhưng nó không bao giờ cấp được quyền gì.

### Federation — chọn theo nguồn danh tính

- **SAML 2.0 / IAM Identity Center** → thư mục doanh nghiệp (Active Directory, ADFS); SSO cho nhân sự trên nhiều account.
- **Amazon Cognito** → *người dùng cuối của ứng dụng* (mobile/web), user pool cộng identity pool, đăng nhập bằng mạng xã hội.
- Quy tắc nhanh: "nhân viên của chúng ta" → Identity Center / SAML. "khách hàng dùng app của chúng ta" → Cognito.

### Audit tooling

- **Credential Report** — file CSV cấp account về trạng thái credential của từng user. Một bản chụp phục vụ compliance.
- **Access Advisor** — theo từng entity: "service được cấp quyền so với lần thực sự dùng cuối cùng". Đây là công cụ để **cắt gọt về least privilege**.
- **CloudTrail** — ai đã gọi API nào, khi nào. Hãy bật ở mọi nơi.

---

## 22–27 phút · Block C — Trade-offs (những cặp dễ lẫn)

### SCP vs. IAM policy vs. permissions boundary

| | Gắn vào | Cấp quyền? | Hạn chế? | Phạm vi |
|---|---|---|---|---|
| **IAM identity policy** | User / group / role | ✅ | ✅ (explicit deny) | Entity đó, trong account đó |
| **SCP** | Org root / OU / account | ❌ không bao giờ | ✅ ceiling cho toàn bộ account | Mọi IAM principal trong member account — **bao gồm cả administrator** |
| **Permissions boundary** | Một user hoặc role duy nhất | ❌ không bao giờ | ✅ ceiling cho đúng entity đó | Cho phép một admin được uỷ quyền tạo role mà không leo thang quyền vượt quá boundary |

Nếu tình huống nói *"ngăn bất kỳ user nào trong account, kể cả administrator, làm X"* → **SCP**. Nếu nói *"cho đội dev tạo role nhưng không cấp nhiều hơn những gì họ đã có"* → **permissions boundary**.

### IAM role vs. access key của IAM user

Role: tạm thời, tự động rotate, không có gì để bị lộ, gắn được vào EC2 / Lambda / ECS. Access key: tồn tại lâu dài, dễ bị đẩy vào source control, bạn phải tự rotate. **Đáp án nào lưu credential trên instance là đáp án sai** — trừ khi tình huống nêu rõ là không thể dùng role (ví dụ một server on-premises — và ngay cả khi đó vẫn ưu tiên IAM Roles Anywhere).

### Organizations vs. Control Tower vs. IAM Identity Center

- **Organizations** — hộp chứa các account, phần billing và cơ chế SCP. Đây là *phần đường ống*.
- **Control Tower** — landing zone tự động cộng các guardrail phòng ngừa/phát hiện đặt trên Organizations. Đây là *bộ thiết lập có định hướng*.
- **IAM Identity Center** — một lần đăng nhập và các permission set trên các account đó. Đây là *tầng truy cập cho con người*.

### Multi-AZ vs. Multi-Region (xem trước cho những ngày sau)

Multi-AZ = high availability trong một Region, synchronous replication cho các managed database, failover trong vài giây đến một hai phút. Multi-Region = disaster recovery và độ trễ toàn cầu, asynchronous, đắt hơn, và phát sinh thêm phí truyền dữ liệu cross-Region. Đừng chọn multi-Region khi ràng buộc được nêu là "một data center bị sự cố".

---

## 27–30 phút · Block D — Recall drill (chỉ có gợi ý, không có đáp án lựa chọn)

Hãy trả lời to thành tiếng. Bất kỳ sự do dự nào cũng có nghĩa là phải đọc lại dòng đó ở trên.

1. Một triển khai single-Region, 3-AZ sống sót qua failure domain nào — và không sống sót qua failure domain nào?
2. Kể tên 6 pillar của Well-Architected, theo thứ tự nào cũng được.
3. Ai patch guest OS trên EC2? Trên RDS?
4. Trong ba câu: SCP làm được gì, không làm được gì, và không áp dụng cho ai.
5. Nêu thứ tự policy evaluation.
6. Số access key tối đa mỗi user. Số managed policy tối đa mỗi role.
7. Credential Report vs. Access Advisor — cái nào dẫn dắt least privilege?
8. Nhân viên doanh nghiệp cần SSO vào 12 account: service nào? Khách hàng đăng nhập vào app mobile của bạn: service nào?

**Score yourself:** 7–8 → làm bài test ngay. 5–6 → đọc lại Block B rồi làm test. 4 hoặc thấp hơn → chạy lại Block B và C trước; bài test lúc này chỉ làm bạn thấy bức bối.

---

## Tomorrow's hook

Ngày 2 tiếp tục với **EC2 và các compute pricing model** (On-Demand / Reserved / Savings Plans / Spot) cộng với **EBS vs. instance store** — chỗ đầu tiên mà Domain 4 (Cost Optimization, 20%) mang lại điểm thật.

## Parking Lot

Mọi thứ bạn đã bỏ qua. Tra cứu *sau* khi làm bài test.

-
-
-

---

> **Disclaimer:** Tài liệu học được tổng hợp từ các ghi chú trong repository này nhằm mục đích ôn thi cá nhân. Các giới hạn và hành vi phản ánh hành vi AWS được tài liệu hóa tại thời điểm viết — hãy kiểm chứng lại với tài liệu AWS hiện hành trước khi dựa vào một con số cụ thể.
